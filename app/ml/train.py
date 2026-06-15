# app/ml/train.py
import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
import os

def generate_synthetic_data(num_samples=5000):
    """Generates fake historical delivery data for training."""
    np.random.seed(42)
    
    # Random weights between 1kg and 50kg
    weights = np.random.uniform(1.0, 50.0, num_samples)
    
    # Random distances between 2km and 150km (e.g., Akure to Ondo town)
    distances = np.random.uniform(2.0, 150.0, num_samples)
    
    # Hour of the day (0 to 23)
    hours = np.random.randint(0, 24, num_samples)
    
    # Rush hour boolean (7-9 AM and 4-6 PM)
    is_rush_hour = ((hours >= 7) & (hours <= 9)) | ((hours >= 16) & (hours <= 18))
    
    # Baseline pricing logic (what the model needs to figure out)
    # Base 1000 NGN + 150/kg + 50/km + 30% surge during rush hour
    prices = 1000 + (weights * 150) + (distances * 50)
    prices = np.where(is_rush_hour, prices * 1.3, prices)
    
    # Add a little bit of random noise/variation so it's not perfectly linear
    noise = np.random.normal(0, 300, num_samples)
    prices = prices + noise
    # Ensure no negative prices
    prices = np.clip(prices, a_min=1000, a_max=None)
    
    df = pd.DataFrame({
        'weight_kg': weights,
        'distance_km': distances,
        'hour_of_day': hours,
        'is_rush_hour': is_rush_hour.astype(int),
        'price_ngn': prices
    })
    
    return df

def train_and_save_model():
    print("🚚 Generating historical logistics data...")
    df = generate_synthetic_data()
    
    # Split into features (X) and target (y)
    X = df[['weight_kg', 'distance_km', 'hour_of_day', 'is_rush_hour']]
    y = df['price_ngn']
    
    # Split into training and testing sets
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("🧠 Training XGBoost Model...")
    model = xgb.XGBRegressor(
        objective='reg:squarederror',
        n_estimators=100,
        learning_rate=0.1,
        max_depth=5
    )
    
    model.fit(X_train, y_train)
    
    # Test the model's accuracy
    predictions = model.predict(X_test)
    mae = mean_absolute_error(y_test, predictions)
    print(f"📊 Model trained! Mean Absolute Error: ±{mae:.2f} NGN")
    
    # Save the model to disk
    model_path = os.path.join(os.path.dirname(__file__), 'pricing_model.json')
    model.save_model(model_path)
    print(f"💾 Model saved successfully to: {model_path}")

if __name__ == "__main__":
    train_and_save_model()