import uuid
from datetime import datetime

from pydantic import BaseModel


class BannerResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    title: str
    subtitle: str | None
    image_url: str
    target_url: str | None
    is_active: bool
    created_at: datetime
