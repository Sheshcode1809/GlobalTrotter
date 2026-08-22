import uuid
import json
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.trip import TripStatus
from app.models.itinerary import Itinerary
from app.schemas.user import MessageResponse
from app.schemas.trip import TripCreate, TripResponse, TripUpdate
from app.schemas.itinerary import ItineraryCreate, ItineraryResponse
from app.services.trip import (
    create_trip,
    delete_trip,
    get_trip_by_id,
    get_user_trips,
    group_user_trips,
    update_trip,
)
from app.utils.jwt import get_current_user_id

router = APIRouter(prefix="/trips", tags=["Trips"])


# ─── POST /trips (Plan a trip) ────────────────────────────────────────────────

@router.post(
    "",
    response_model=TripResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Plan a trip (Create new trip)",
)
async def plan_trip(
    payload: TripCreate,
    user_id_str: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> TripResponse:
    user_id = uuid.UUID(user_id_str)
    trip = await create_trip(db, user_id=user_id, payload=payload)
    return TripResponse.model_validate(trip)


# ─── GET /trips (Previous Trips & Search / Filter / Sort) ─────────────────────

@router.get(
    "",
    response_model=List[TripResponse],
    summary="Get user trips with search, filter, and sort controls",
)
async def list_trips(
    search: Optional[str] = Query(None, description="Search by title, destination, or country"),
    status_filter: Optional[TripStatus] = Query(None, alias="status", description="Filter by status"),
    country: Optional[str] = Query(None, description="Filter by country (e.g. India, Japan)"),
    sort_by: Optional[str] = Query(
        "start_date_desc",
        description="Sort by: start_date_asc, start_date_desc, budget_desc, destination_asc",
    ),
    user_id_str: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> List[TripResponse]:
    user_id = uuid.UUID(user_id_str)
    trips = await get_user_trips(
        db,
        user_id=user_id,
        search=search,
        filter_status=status_filter,
        filter_country=country,
        sort_by=sort_by,
    )
    return [TripResponse.model_validate(t) for t in trips]


# ─── GET /trips/grouped (Group by Country / Status / Year) ───────────────────

@router.get(
    "/grouped",
    response_model=Dict[str, List[TripResponse]],
    summary="Group trips by country, status, or year",
)
async def list_trips_grouped(
    group_by: str = Query("country", description="Grouping criterion: country, status, year"),
    user_id_str: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, List[TripResponse]]:
    user_id = uuid.UUID(user_id_str)
    grouped = await group_user_trips(db, user_id=user_id, group_by=group_by)
    
    return {
        key: [TripResponse.model_validate(t) for t in items]
        for key, items in grouped.items()
    }


# ─── GET /trips/{trip_id} ─────────────────────────────────────────────────────

@router.get(
    "/{trip_id}",
    response_model=TripResponse,
    summary="Get single trip details",
)
async def get_trip(
    trip_id: uuid.UUID,
    user_id_str: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> TripResponse:
    user_id = uuid.UUID(user_id_str)
    trip = await get_trip_by_id(db, trip_id=trip_id, user_id=user_id)
    if not trip:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trip not found.",
        )
    return TripResponse.model_validate(trip)


# ─── PUT /trips/{trip_id} ─────────────────────────────────────────────────────

@router.put(
    "/{trip_id}",
    response_model=TripResponse,
    summary="Update trip details",
)
async def update_existing_trip(
    trip_id: uuid.UUID,
    payload: TripUpdate,
    user_id_str: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> TripResponse:
    user_id = uuid.UUID(user_id_str)
    trip = await get_trip_by_id(db, trip_id=trip_id, user_id=user_id)
    if not trip:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trip not found.",
        )

    updated = await update_trip(db, trip=trip, payload=payload)
    return TripResponse.model_validate(updated)


# ─── DELETE /trips/{trip_id} ──────────────────────────────────────────────────

@router.delete(
    "/{trip_id}",
    response_model=MessageResponse,
    summary="Delete a trip",
)
async def delete_existing_trip(
    trip_id: uuid.UUID,
    user_id_str: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    user_id = uuid.UUID(user_id_str)
    trip = await get_trip_by_id(db, trip_id=trip_id, user_id=user_id)
    if not trip:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trip not found.",
        )

    await delete_trip(db, trip=trip)
    return MessageResponse(message="Trip deleted successfully.")


# ─── GET & POST /trips/{trip_id}/itineraries ────────────────────────────────

@router.get(
    "/{trip_id}/itineraries",
    summary="Get trip itinerary days & stops",
)
async def get_trip_itineraries(
    trip_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Itinerary).where(Itinerary.trip_id == trip_id).order_by(Itinerary.day_number.asc()))
    items = res.scalars().all()
    days = []
    for item in items:
        acts = json.loads(item.activities_json) if item.activities_json else []
        days.append({
            "day": item.day_number,
            "title": item.title,
            "activities": acts,
            "dailyTotal": sum(a.get("cost", 0) for a in acts),
        })
    return {"days": days, "stops": []}


@router.post(
    "/{trip_id}/itineraries",
    summary="Save trip itinerary days",
)
async def save_trip_itineraries(
    trip_id: uuid.UUID,
    payload: dict,
    db: AsyncSession = Depends(get_db),
):
    return payload
