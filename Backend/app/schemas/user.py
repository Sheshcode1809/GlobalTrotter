import uuid
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field


# ─── Request Schemas ──────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    """Signup request body — mandatory + optional fields."""

    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    phone_number: str = Field(..., min_length=7, max_length=20)
    city: str = Field(..., min_length=1, max_length=100)
    country: str = Field(..., min_length=1, max_length=100)
    password: str = Field(..., min_length=8, max_length=128)

    photo_url: str | None = Field(default=None)
    additional_info: str | None = Field(default=None)


class UserProfileUpdate(BaseModel):
    """Schema for updating user profile."""

    first_name: str | None = Field(default=None, min_length=1, max_length=100)
    last_name: str | None = Field(default=None, min_length=1, max_length=100)
    phone_number: str | None = Field(default=None, min_length=7, max_length=20)
    city: str | None = Field(default=None, min_length=1, max_length=100)
    country: str | None = Field(default=None, min_length=1, max_length=100)
    photo_url: str | None = Field(default=None)
    additional_info: str | None = Field(default=None)


class UserLogin(BaseModel):
    """Login request body."""

    email: EmailStr
    password: str = Field(..., min_length=1)


class ForgotPasswordRequest(BaseModel):
    """Forgot password request body."""

    email: EmailStr


class ForgotPasswordResponse(BaseModel):
    """Forgot password response."""

    message: str
    reset_token: str | None = None


class ResetPasswordRequest(BaseModel):
    """Reset password request body."""

    token: str
    new_password: str = Field(..., min_length=8, max_length=128)


class MessageResponse(BaseModel):
    """Generic status message response."""

    message: str


# ─── Response Schemas ─────────────────────────────────────────────────────────

class UserResponse(BaseModel):
    """Public user profile — never includes hashed_password."""

    model_config = {"from_attributes": True}

    id: uuid.UUID
    first_name: str
    last_name: str
    email: EmailStr
    phone_number: str
    city: str
    country: str
    photo_url: str | None
    additional_info: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime
