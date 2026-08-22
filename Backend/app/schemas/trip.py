import uuid
from datetime import date, datetime

from pydantic import BaseModel, Field

from app.models.trip import TripStatus


class TripCreate(BaseModel):
    """Schema for creating a new trip ('+ Plan a trip')."""

    title: str = Field(..., min_length=1, max_length=255)
    destination_name: str = Field(..., min_length=1, max_length=255)
    country: str = Field(..., min_length=1, max_length=100)
    start_date: date
    end_date: date
    budget: float | None = Field(default=None, ge=0)
    status: TripStatus = Field(default=TripStatus.UPCOMING)
    notes: str | None = Field(default=None)


class TripUpdate(BaseModel):
    """Schema for updating an existing trip."""

    title: str | None = Field(default=None, min_length=1, max_length=255)
    destination_name: str | None = Field(default=None, min_length=1, max_length=255)
    country: str | None = Field(default=None, min_length=1, max_length=100)
    start_date: date | None = Field(default=None)
    end_date: date | None = Field(default=None)
    budget: float | None = Field(default=None, ge=0)
    status: TripStatus | None = Field(default=None)
    notes: str | None = Field(default=None)


class TripResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    user_id: uuid.UUID
    title: str
    destination_name: str
    country: str
    start_date: date
    end_date: date
    budget: float | None
    status: TripStatus
    notes: str | None
    created_at: datetime
    updated_at: datetime
