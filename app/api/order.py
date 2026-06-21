# app/api/order.py
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.schemas.order import OrderCreate, OrderResponse, OrderStatusUpdate
from app.services.order import create_order, update_order_status
from app.models.order import Order, OrderStatus
from app.models.user import User
from app.api.deps import get_current_user

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def create_new_order(
    order_in: OrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Creates a new logistics order.
    Only accessible by users with the 'Sender' role.
    """
    if current_user.role.value not in ["Sender", "Admin"]:
        raise HTTPException(status_code=403, detail="Only Senders can create orders.")

    return await create_order(db, order_in, current_user.id)

@router.patch("/{order_id}/status", response_model=OrderResponse)
async def change_order_status(
    order_id: int,
    status_update: OrderStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Moves an order through the State Machine (pending -> accepted -> picked_up -> etc).
    """
    # Enforce Driver verification
    if current_user.role.value == "Driver" and not current_user.is_verified:
        raise HTTPException(
            status_code=403,
            detail="Drivers must be verified via OTP before accepting orders."
        )

    return await update_order_status(
        db=db,
        order_id=order_id,
        new_status=status_update.status,
        user_id=current_user.id,
        user_role=current_user.role.value
    )

# ---------- Listing & Detail (added for the frontend) ----------

@router.get("/", response_model=List[OrderResponse])
async def list_my_orders(
    status_filter: Optional[OrderStatus] = Query(None, alias="status"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Lists orders relevant to the current user.
    - Senders: orders they created.
    - Drivers: orders they have been assigned to.
    - Admins: every order.
    """
    stmt = select(Order).options(selectinload(Order.sender), selectinload(Order.driver))

    role = current_user.role.value
    if role == "Sender":
        stmt = stmt.where(Order.sender_id == current_user.id)
    elif role == "Driver":
        stmt = stmt.where(Order.driver_id == current_user.id)
    elif role == "Admin":
        pass  # no filter
    else:
        raise HTTPException(status_code=403, detail="Unknown role")

    if status_filter is not None:
        stmt = stmt.where(Order.status == status_filter)

    stmt = stmt.order_by(Order.created_at.desc())
    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("/available", response_model=List[OrderResponse])
async def list_available_orders(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Driver-only: lists orders that are still 'pending' and ready to claim.
    """
    if current_user.role.value != "Driver":
        raise HTTPException(status_code=403, detail="Only Drivers can browse available orders.")
    if not current_user.is_verified:
        raise HTTPException(
            status_code=403,
            detail="Drivers must be verified via OTP before accepting orders."
        )

    stmt = (
        select(Order)
        .options(selectinload(Order.sender), selectinload(Order.driver))
        .where(Order.status == OrderStatus.pending)
        .order_by(Order.created_at.desc())
    )
    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("/{tracking_number}", response_model=OrderResponse)
async def get_order_by_tracking_number(
    tracking_number: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Fetches a single order by its public tracking number.
    Visible to: the sender, the assigned driver, or any admin.
    """
    stmt = (
        select(Order)
        .options(selectinload(Order.sender), selectinload(Order.driver))
        .where(Order.tracking_number == tracking_number)
    )
    result = await db.execute(stmt)
    order = result.scalars().first()

    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    role = current_user.role.value
    if role == "Admin":
        return order
    if role == "Sender" and order.sender_id == current_user.id:
        return order
    if role == "Driver" and order.driver_id == current_user.id:
        return order

    raise HTTPException(status_code=403, detail="You do not have access to this order.")


@router.post("/{order_id}/claim", response_model=OrderResponse)
async def claim_order(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Driver-only: claim a pending order.
    Atomically assigns the driver and flips status pending -> accepted.
    Returns 409 if the order has already been claimed by someone else.
    """
    if current_user.role.value != "Driver":
        raise HTTPException(status_code=403, detail="Only Drivers can claim orders.")
    if not current_user.is_verified:
        raise HTTPException(
            status_code=403,
            detail="Drivers must be verified via OTP before accepting orders."
        )

    stmt = (
        select(Order)
        .where(Order.id == order_id)
        .with_for_update()  # row-level lock so two drivers can't claim the same order
    )
    result = await db.execute(stmt)
    order = result.scalars().first()

    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != OrderStatus.pending:
        raise HTTPException(status_code=409, detail="Order is no longer available.")
    if order.driver_id is not None:
        raise HTTPException(status_code=409, detail="Order has already been claimed.")

    order.driver_id = current_user.id
    order.status = OrderStatus.accepted
    await db.commit()
    await db.refresh(order)
    return order