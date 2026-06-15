# app/services/order.py
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException, status
from app.models.order import Order, OrderStatus
from app.schemas.order import OrderCreate

from app.ml.predict import predict_dynamic_price
from app.ml.predict import predict_dynamic_price
from app.services.maps import get_driving_distance
from app.workers.matchmaker import find_closest_drivers # <-- ADD THIS IMPORT


async def create_order(db: AsyncSession, order_in: OrderCreate, sender_id: int) -> Order:
    """Creates a new logistics order with a calculated price."""
    
    distance_km = await get_driving_distance(order_in.pickup_address, order_in.dropoff_address)    # 2. Ask the XGBoost model for the dynamic price
    # 3. Ask the XGBoost model for the dynamic price using the REAL distance
    dynamic_price = predict_dynamic_price(order_in.weight_kg, distance_km)
    
    db_order = Order(
        sender_id=sender_id,
        pickup_address=order_in.pickup_address,
        dropoff_address=order_in.dropoff_address,
        item_description=order_in.item_description,
        weight_kg=order_in.weight_kg,
        price=dynamic_price,
        status=OrderStatus.pending
    )
    
    db.add(db_order)
    await db.commit()
    await db.refresh(db_order)
    find_closest_drivers.delay(db_order.id, db_order.pickup_address)
    return db_order

async def update_order_status(
    db: AsyncSession, 
    order_id: int, 
    new_status: OrderStatus, 
    user_id: int, 
    user_role: str
) -> Order:
    """
    The Order State Machine. Enforces strict transitions.
    Drivers can update status. Senders can only cancel if pending.
    """
    query = select(Order).where(Order.id == order_id)
    result = await db.execute(query)
    order = result.scalars().first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Define valid forward transitions
    valid_transitions = {
        OrderStatus.pending: [OrderStatus.accepted, OrderStatus.cancelled],
        OrderStatus.accepted: [OrderStatus.picked_up, OrderStatus.cancelled],
        OrderStatus.picked_up: [OrderStatus.in_transit],
        OrderStatus.in_transit: [OrderStatus.delivered],
        OrderStatus.delivered: [],
        OrderStatus.cancelled: []
    }

    if new_status not in valid_transitions[order.status]:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid transition from {order.status} to {new_status}"
        )

    # Role-based constraints
    if new_status == OrderStatus.accepted:
        if user_role != "Driver":
            raise HTTPException(status_code=403, detail="Only Drivers can accept orders")
        # Assign the driver to the order!
        order.driver_id = user_id

    order.status = new_status
    await db.commit()
    await db.refresh(order)
    return order