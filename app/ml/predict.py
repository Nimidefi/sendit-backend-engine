# app/ml/predict.py
import os
import random
from datetime import datetime
import pandas as pd
import xgboost as xgb

# 1. Load the model globally! 
# We do this OUTSIDE the function so the server only reads the file once when it boots up,
# rather than reading the hard drive on every single customer request.
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'pricing_model.json')
pricing_model = xgb.XGBRegressor()
pricing_model.load_model(MODEL_PATH)

"""def estimate_distance(pickup: str, dropoff: str) -> float:
    
    MOCK FUNCTION: In Phase 4, we would call the Google Maps API here.
    For now, we will generate a realistic distance between 5km and 50km.
    
    return round(random.uniform(5.0, 50.0), 1)"""

def predict_dynamic_price(weight_kg: float, distance_km: float) -> float:
    """Formats the real-time data and asks the AI for a price."""
    
    # Calculate time-based features
    current_hour = datetime.now().hour
    is_rush_hour = 1 if ((7 <= current_hour <= 9) or (16 <= current_hour <= 18)) else 0
    
    # Format the data exactly how the model was trained (as a Pandas DataFrame)
    input_data = pd.DataFrame([{
        'weight_kg': weight_kg,
        'distance_km': distance_km,
        'hour_of_day': current_hour,
        'is_rush_hour': is_rush_hour
    }])
    
    # The predict function returns an array of results. We grab the first [0] one.
    predicted_price = pricing_model.predict(input_data)[0]
    
    # Return the price rounded to 2 decimal places (standard currency format)
    return round(float(predicted_price), 2)