from pydantic import BaseModel, EmailStr, Field


class AdminLogin(BaseModel):
    username: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


class AdminStatsResponse(BaseModel):
    total_users: int
    active_users: int
    total_trips: int
    total_community_posts: int
