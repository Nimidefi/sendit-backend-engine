# app/core/websocket.py
from fastapi import WebSocket

class ConnectionManager:
    def __init__(self):
        # This dictionary maps an order_id to a list of active WebSocket connections
        self.active_connections: dict[int, list[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, order_id: int):
        """Accepts a new connection and adds it to the order's tracking room."""
        await websocket.accept()
        if order_id not in self.active_connections:
            self.active_connections[order_id] = []
        self.active_connections[order_id].append(websocket)

    def disconnect(self, websocket: WebSocket, order_id: int):
        """Removes the connection when a user closes their browser."""
        if order_id in self.active_connections:
            self.active_connections[order_id].remove(websocket)
            # Clean up the memory if no one is watching this order anymore
            if not self.active_connections[order_id]:
                del self.active_connections[order_id]

    async def broadcast_to_order(self, message: dict, order_id: int):
        """Pushes a JSON message to everyone watching this specific order."""
        if order_id in self.active_connections:
            for connection in self.active_connections[order_id]:
                await connection.send_json(message)

# Create a single global instance of the manager
manager = ConnectionManager()