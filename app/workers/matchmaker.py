# app/workers/matchmaker.py
import time
from app.core.celery_app import celery_app

@celery_app.task(name="find_closest_drivers")
def find_closest_drivers(order_id: int, pickup_address: str):
    """
    A background task that simulates searching for nearby drivers
    and sending them push notifications.
    """
    print(f"\n{'='*50}")
    print(f"🔍 [Order #{order_id}] BACKGROUND TASK INITIATED")
    print(f"📍 Location: {pickup_address}")
    print(f"{'='*50}\n")
    
    # Simulate a heavy, time-consuming database query (e.g., PostGIS radius search)
    time.sleep(3)
    print(f"📡 [Order #{order_id}] Found 3 active drivers within a 5km radius.")
    
    # Simulate the time it takes to fire off external Push Notifications (FCM/APNs)
    time.sleep(2)
    print(f"📲 [Order #{order_id}] Push notifications sent to Driver A, Driver B, and Driver C!")
    print(f"⏳ [Order #{order_id}] Waiting for a driver to accept...\n")
    
    return True