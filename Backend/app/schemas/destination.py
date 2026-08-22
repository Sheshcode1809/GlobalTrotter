import uuid
from datetime import datetime

from pydantic import BaseModel


class DestinationResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    name: str
    region_name: str
    image_url: str
    description: str | None
    rating: float
    is_top_selection: bool
    created_at: datetime
