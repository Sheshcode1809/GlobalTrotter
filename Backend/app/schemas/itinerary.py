import uuid
from datetime import date, datetime
from pydantic import BaseModel, Field


class ItineraryCreate(BaseModel):
    day_number: int = Field(..., ge=1)
    itinerary_date: date | None = Field(default=None)
    title: str = Field(..., min_length=1, max_length=255)
    activities_json: str | None = Field(default=None)


class ItineraryResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    trip_id: uuid.UUID
    day_number: int
    itinerary_date: date | None
    title: str
    activities_json: str | None
    created_at: datetime
