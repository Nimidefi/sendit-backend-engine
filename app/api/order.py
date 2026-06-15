# app/api/order.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.order import OrderCreate, OrderResponse, OrderStatusUpdate
from app.services.order import create_order, update_order_status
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