# app/api/tracking.py
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.core.websocket import manager

router = APIRouter(tags=["Tracking"])

@router.websocket("/ws/tracking/{order_id}")
async def tracking_endpoint(websocket: WebSocket, order_id: int):
    """
    A persistent connection for live GPS updates. 
    The Driver sends data here, and the server broadcasts it to the Sender.
    """
    await manager.connect(websocket, order_id)
    try:
        # Keep the connection open forever (until someone disconnects)
        while True:
            # 1. Wait for the Driver to send their GPS coordinates
            data = await websocket.receive_json()
            
            # 2. Instantly broadcast those coordinates to everyone watching this order
            await manager.broadcast_to_order({
                "order_id": order_id,
                "latitude": data.get("lat"),
                "longitude": data.get("lng"),
                "status": "in_transit"
            }, order_id)
            
    except WebSocketDisconnect:
        manager.disconnect(websocket, order_id)