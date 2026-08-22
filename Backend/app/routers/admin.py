from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.database import get_db
from app.models.user import User
from app.models.trip import Trip
from app.models.community import CommunityPost
from app.schemas.admin import AdminLogin, AdminStatsResponse
from app.schemas.user import UserResponse, MessageResponse
from app.schemas.token import Token
from app.utils.jwt import create_access_token

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.post("/login", response_model=Token, summary="Admin login")
async def admin_login(payload: AdminLogin) -> Token:
    if payload.username.lower() in ["admin", "admin@globetrotter.com"] and payload.password in ["admin123", "admin"]:
        subject = "admin_master_id"
        return Token(
            access_token=create_access_token(subject),
            refresh_token=create_access_token(subject),
        )
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid admin credentials.")


@router.get("/stats", response_model=AdminStatsResponse, summary="Get system stats")
async def get_admin_stats(db: AsyncSession = Depends(get_db)) -> AdminStatsResponse:
    total_users_res = await db.execute(select(func.count(User.id)))
    total_users = total_users_res.scalar() or 0

    active_users_res = await db.execute(select(func.count(User.id)).where(User.is_active == True))
    active_users = active_users_res.scalar() or 0

    total_trips_res = await db.execute(select(func.count(Trip.id)))
    total_trips = total_trips_res.scalar() or 0

    posts_res = await db.execute(select(func.count(CommunityPost.id)))
    total_posts = posts_res.scalar() or 0

    return AdminStatsResponse(
        total_users=total_users,
        active_users=active_users,
        total_trips=total_trips,
        total_community_posts=total_posts,
    )


@router.get("/users", response_model=List[UserResponse], summary="List all users")
async def get_all_users(db: AsyncSession = Depends(get_db)) -> List[UserResponse]:
    res = await db.execute(select(User).order_by(User.created_at.desc()))
    users = res.scalars().all()
    return [UserResponse.model_validate(u) for u in users]


@router.delete("/users/{email}", response_model=MessageResponse, summary="Delete user by email")
async def delete_user(email: str, db: AsyncSession = Depends(get_db)) -> MessageResponse:
    res = await db.execute(select(User).where(User.email == email))
    user = res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    await db.delete(user)
    await db.commit()
    return MessageResponse(message=f"User {email} deleted successfully.")
