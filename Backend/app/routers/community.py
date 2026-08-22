import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.community import CommunityPost
from app.models.user import User
from app.schemas.community import CommunityPostCreate, CommunityPostResponse
from app.utils.jwt import get_current_user_id

router = APIRouter(prefix="/community", tags=["Community"])


@router.get("/posts", response_model=List[CommunityPostResponse], summary="Get community posts")
async def get_community_posts(db: AsyncSession = Depends(get_db)) -> List[CommunityPostResponse]:
    result = await db.execute(select(CommunityPost).order_by(CommunityPost.created_at.desc()))
    posts = result.scalars().all()
    return [CommunityPostResponse.model_validate(p) for p in posts]


@router.post("/posts", response_model=CommunityPostResponse, status_code=status.HTTP_201_CREATED, summary="Create community post")
async def create_community_post(
    payload: CommunityPostCreate,
    user_id_str: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> CommunityPostResponse:
    user_id = uuid.UUID(user_id_str)
    user_res = await db.execute(select(User).where(User.id == user_id))
    user = user_res.scalar_one_or_none()
    author_name = f"{user.first_name} {user.last_name}" if user else "Traveler"

    post = CommunityPost(
        user_id=user_id,
        author_name=author_name,
        title=payload.title,
        content=payload.content,
        image_url=payload.image_url,
        location=payload.location,
        likes_count=0,
    )
    db.add(post)
    await db.commit()
    await db.refresh(post)
    return CommunityPostResponse.model_validate(post)


@router.post("/posts/{post_id}/like", response_model=CommunityPostResponse, summary="Like a community post")
async def like_community_post(
    post_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> CommunityPostResponse:
    res = await db.execute(select(CommunityPost).where(CommunityPost.id == post_id))
    post = res.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found.")

    post.likes_count += 1
    await db.commit()
    await db.refresh(post)
    return CommunityPostResponse.model_validate(post)
