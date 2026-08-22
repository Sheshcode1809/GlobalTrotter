import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.database import get_db
from app.models.trip import Trip, TripStatus
from app.schemas.analytics import AnalyticsSummaryResponse
from app.utils.jwt import get_current_user_id

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/summary", response_model=AnalyticsSummaryResponse, summary="Get user travel statistics")
async def get_analytics_summary(
    user_id_str: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> AnalyticsSummaryResponse:
    user_id = uuid.UUID(user_id_str)
    
    # Fetch all trips for user
    res = await db.execute(select(Trip).where(Trip.user_id == user_id))
    trips = res.scalars().all()

    total_trips = len(trips)
    upcoming_trips = sum(1 for t in trips if t.status == TripStatus.UPCOMING or t.status == TripStatus.PLANNING)
    completed_trips = sum(1 for t in trips if t.status == TripStatus.COMPLETED)
    countries = len(set(t.country for t in trips if t.country))
    total_spent = sum(t.budget or 0.0 for t in trips)

    return AnalyticsSummaryResponse(
        total_trips=total_trips,
        upcoming_trips=upcoming_trips,
        completed_trips=completed_trips,
        countries_visited=countries,
        total_budget_spent=total_spent,
    )
