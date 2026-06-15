# app/schemas/order.py
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from app.models.order import OrderStatus

class OrderCreate(BaseModel):
    pickup_address: str = Field(..., min_length=5, description="Full pickup address")
    dropoff_address: str = Field(..., min_length=5, description="Full dropoff address")
    item_description: str = Field(..., min_length=2)
    weight_kg: float = Field(..., gt=0.0, description="Weight in kilograms must be greater than 0")

class OrderStatusUpdate(BaseModel):
    status: OrderStatus

class OrderResponse(BaseModel):
    id: int
    tracking_number: str
    sender_id: int
    driver_id: Optional[int]
    
    pickup_address: str
    dropoff_address: str
    item_description: str
    weight_kg: float
    
    price: float
    status: OrderStatus
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True