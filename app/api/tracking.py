# app/api/tracking.py
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import jwt

from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.core.websocket import manager
from app.models.order import Order, OrderStatus
from app.models.user import User

router = APIRouter(tags=["Tracking"])


async def _authorize_ws(token: str | None, order_id: int) -> tuple[User | None, Order | None]:
    """
    Verify the JWT token from the query string and check that the user is
    allowed to subscribe to this order's tracking channel.

    Returns (user, order) on success, or (None, None) on failure (caller should close).
    """
    if not token:
        return None, None
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = int(payload.get("sub"))
        if user_id is None:
            return None, None
    except jwt.PyJWTError:
        return None, None

    async with AsyncSessionLocal() as db:  # type: AsyncSession
        user_q = await db.execute(select(User).where(User.id == user_id))
        user = user_q.scalars().first()
        order_q = await db.execute(select(Order).where(Order.id == order_id))
        order = order_q.scalars().first()
        if user is None or order is None:
            return None, None

        role = user.role.value
        if role == "Admin":
            return user, order
        if role == "Sender" and order.sender_id == user.id:
            return user, order
        if role == "Driver" and order.driver_id == user.id:
            return user, order
        return None, None


@router.websocket("/ws/tracking/{order_id}")
async def tracking_endpoint(websocket: WebSocket, order_id: int, token: str | None = None):
    """
    A persistent connection for live GPS updates.
    The Driver sends data here, and the server broadcasts it to the Sender.

    Auth: pass the JWT as a `?token=...` query param.
    Sender / assigned Driver / Admin may subscribe; only the assigned Driver may publish.
    """
    user, order = await _authorize_ws(token, order_id)
    if user is None:
        # 4401 is a custom close code signalling auth failure to the client.
        await websocket.close(code=4401)
        return

    is_driver = user.role.value == "Driver" and order.driver_id == user.id

    await manager.connect(websocket, order_id)
    try:
        # Send a hello message so the client knows the channel is open.
        await websocket.send_json({
            "type": "hello",
            "order_id": order_id,
            "role": user.role.value,
        })

        while True:
            data = await websocket.receive_json()

            # Senders and admins are listeners only.
            if not is_driver:
                continue

            # Refresh the latest status so the broadcast reflects current state.
            async with AsyncSessionLocal() as db:  # type: AsyncSession
                status_q = await db.execute(select(Order.status).where(Order.id == order_id))
                current_status = status_q.scalar_one_or_none() or OrderStatus.in_transit.value

            await manager.broadcast_to_order({
                "type": "location",
                "order_id": order_id,
                "latitude": data.get("lat"),
                "longitude": data.get("lng"),
                "status": current_status,
            }, order_id)

    except WebSocketDisconnect:
        manager.disconnect(websocket, order_id)