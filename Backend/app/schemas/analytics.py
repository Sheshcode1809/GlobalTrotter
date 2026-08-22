from pydantic import BaseModel


class AnalyticsSummaryResponse(BaseModel):
    total_trips: int
    upcoming_trips: int
    completed_trips: int
    countries_visited: int
    total_budget_spent: float
