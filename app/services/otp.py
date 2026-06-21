# app/services/otp.py
import random
import string
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException, status
from app.models.user import User

OTP_EXPIRATION_SECONDS = 600  # 10 minutes

async def generate_and_send_otp(email: str, redis: Redis):
    """Generates a 6-digit OTP, stores it in Redis, and 'sends' it."""
    # Generate 6 random digits
    otp_code = ''.join(random.choices(string.digits, k=6))
    
    # Store in Redis with an automatic expiration
    redis_key = f"otp:{email}"
    await redis.setex(redis_key, OTP_EXPIRATION_SECONDS, otp_code)
    
    # In a full production environment, you would use aiosmtplib here.
    # For now, we will print it to the terminal so we can test it!
    # Use ASCII-only labels so Windows terminals (cp1252) don't crash on the emoji.
    print(f"\n{'='*40}")
    print(f"[EMAIL MOCK] Sending OTP to {email}")
    print(f"[Driver Verification Code]: {otp_code}")
    print(f"{'='*40}\n")
    
    return True

async def verify_user_otp(email: str, otp_code: str, db: AsyncSession, redis: Redis):
    """Checks the OTP against Redis and updates the user's verified status."""
    redis_key = f"otp:{email}"
    stored_otp = await redis.get(redis_key)
    
    if not stored_otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="OTP has expired or does not exist."
        )
        
    if stored_otp != otp_code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Invalid OTP code."
        )
        
    # If the code matches, find the user in PostgreSQL and verify them
    query = select(User).where(User.email == email)
    result = await db.execute(query)
    user = result.scalars().first()
    
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
        
    # Update the database
    user.is_verified = True
    await db.commit()
    
    # Delete the OTP from Redis so it can't be used again
    await redis.delete(redis_key)
    
    return user