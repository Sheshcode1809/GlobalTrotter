import uuid
from datetime import datetime
from pydantic import BaseModel, Field


class CommunityPostCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    content: str = Field(..., min_length=1)
    image_url: str | None = Field(default=None)
    location: str | None = Field(default=None)


class CommunityPostResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    user_id: uuid.UUID
    author_name: str
    title: str
    content: str
    image_url: str | None
    location: str | None
    likes_count: int
    created_at: datetime
