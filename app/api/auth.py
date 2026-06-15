# app/api/auth.py
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from redis.asyncio import Redis

from app.core.database import get_db
from app.core.cache import get_redis
from app.schemas.user import UserCreate, UserResponse, TokenResponse, OTPRequest, OTPVerify
from app.services.auth import create_user, authenticate_user
from app.services.otp import generate_and_send_otp, verify_user_otp
from app.core.security import create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate, db: AsyncSession = Depends(get_db)):
    return await create_user(db, user_in)

@router.post("/login", response_model=TokenResponse)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db)):
    user = await authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(subject=user.id, role=user.role.value)
    return {"access_token": access_token, "token_type": "bearer", "role": user.role}

@router.post("/request-otp")
async def request_otp(request: OTPRequest, redis: Redis = Depends(get_redis)):
    """Generates a temporary code and sends it to the user's email."""
    await generate_and_send_otp(request.email, redis)
    return {"message": "If that email exists, an OTP has been sent."}

@router.post("/verify-otp")
async def verify_otp(verify_data: OTPVerify, db: AsyncSession = Depends(get_db), redis: Redis = Depends(get_redis)):
    """Verifies the code and updates the user account."""
    user = await verify_user_otp(verify_data.email, verify_data.otp_code, db, redis)
    return {"message": "Account successfully verified!", "is_verified": user.is_verified}