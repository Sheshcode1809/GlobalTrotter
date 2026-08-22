import uuid
from datetime import date, datetime
from pydantic import BaseModel, Field


class ExpenseCreate(BaseModel):
    category: str = Field(..., min_length=1, max_length=50)
    amount: float = Field(..., gt=0)
    expense_date: date = Field(default_factory=date.today)
    description: str | None = Field(default=None)


class ExpenseResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: uuid.UUID
    trip_id: uuid.UUID
    category: str
    amount: float
    expense_date: date
    description: str | None
    created_at: datetime
