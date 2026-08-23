import uuid
from datetime import datetime
from pydantic import BaseModel, Field


class DestinationCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    region_name: str = Field(..., min_length=1, max_length=100)
    image_url: str = Field(..., min_length=1)
    description: str | None = Field(default=None)
    rating: float = Field(default=4.8, ge=0, le=5)
    estimated_budget: float = Field(default=30000.0, ge=0)
    is_top_selection: bool = Field(default=False)


class DestinationResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    name: str
    region_name: str
    image_url: str
    description: str | None
    rating: float
    estimated_budget: float
    is_top_selection: bool
    created_at: datetime
