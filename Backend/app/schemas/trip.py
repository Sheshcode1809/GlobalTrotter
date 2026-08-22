import uuid
from datetime import datetime
from pydantic import BaseModel, Field, model_validator


class TripCreate(BaseModel):
    name: str | None = None
    trip_name: str | None = Field(default=None, alias="tripName")
    place: str = Field(..., min_length=1)
    start_date: str | None = None
    start_date_alias: str | None = Field(default=None, alias="startDate")
    end_date: str | None = None
    end_date_alias: str | None = Field(default=None, alias="endDate")
    cover_image: str | None = None

    @model_validator(mode="before")
    @classmethod
    def normalize_fields(cls, values: dict) -> dict:
        if isinstance(values, dict):
            # Normalize tripName/name
            if "tripName" in values and "name" not in values:
                values["name"] = values["tripName"]
            elif "name" in values and "tripName" not in values:
                values["tripName"] = values["name"]
            # Normalize startDate/start_date
            if "startDate" in values and "start_date" not in values:
                values["start_date"] = values["startDate"]
            elif "start_date" in values and "startDate" not in values:
                values["startDate"] = values["start_date"]
            # Normalize endDate/end_date
            if "endDate" in values and "end_date" not in values:
                values["end_date"] = values["endDate"]
            elif "end_date" in values and "endDate" not in values:
                values["endDate"] = values["end_date"]
        return values


class TripResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    user_id: uuid.UUID
    name: str
    place: str
    start_date: str
    end_date: str
    cover_image: str | None = None
    created_at: datetime
    updated_at: datetime
