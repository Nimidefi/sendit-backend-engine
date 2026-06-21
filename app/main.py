# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.auth import router as auth_router
from app.api.order import router as order_router
from app.api.tracking import router as tracking_router
from app.api.admin import router as admin_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for the Ondo State Intelligent Logistics Platform",
    version="1.0.0"
)

# CORS Setup: Allows your frontend to make requests to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Attach our routers
app.include_router(auth_router)
app.include_router(order_router)
app.include_router(tracking_router)
app.include_router(admin_router)


@app.get("/")
async def root():
    return {
        "message": "API is live."
    }