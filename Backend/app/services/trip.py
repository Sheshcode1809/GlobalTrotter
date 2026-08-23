import uuid
from typing import Any, Dict, List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.trip import Trip, TripStatus
from app.schemas.trip import TripCreate, TripUpdate


async def create_trip(
    db: AsyncSession, user_id: uuid.UUID, payload: TripCreate
) -> Trip:
    """Create a new trip for user ('+ Plan a trip')."""
    trip = Trip(
        user_id=user_id,
        title=payload.title,
        destination_name=payload.destination_name,
        country=payload.country,
        start_date=payload.start_date,
        end_date=payload.end_date,
        budget=payload.budget,
        status=payload.status,
        notes=payload.notes,
    )
    db.add(trip)
    await db.flush()
    await db.refresh(trip)
    return trip


async def get_user_trips(
    db: AsyncSession,
    user_id: uuid.UUID,
    search: Optional[str] = None,
    filter_status: Optional[TripStatus] = None,
    filter_country: Optional[str] = None,
    sort_by: Optional[str] = "start_date_desc",
) -> List[Trip]:
    """
    Get trips for user with support for:
    - search query (matches title, destination_name, or country)
    - filter by status or country
    - sort by start_date, created_at, budget, destination_name
    """
    query = select(Trip).where(Trip.user_id == user_id)

    # Search filter
    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.where(
            (Trip.title.ilike(search_fmt))
            | (Trip.destination_name.ilike(search_fmt))
            | (Trip.country.ilike(search_fmt))
        )

    # Status filter
    if filter_status:
        query = query.where(Trip.status == filter_status)

    # Country filter
    if filter_country:
        query = query.where(Trip.country.ilike(f"%{filter_country.strip()}%"))

    # Sorting options
    if sort_by == "start_date_asc":
        query = query.order_by(Trip.start_date.asc())
    elif sort_by == "start_date_desc":
        query = query.order_by(Trip.start_date.desc())
    elif sort_by == "budget_desc":
        query = query.order_by(Trip.budget.desc().nulls_last())
    elif sort_by == "destination_asc":
        query = query.order_by(Trip.destination_name.asc())
    else:
        query = query.order_by(Trip.start_date.desc())

    result = await db.execute(query)
    return list(result.scalars().all())


async def group_user_trips(
    db: AsyncSession,
    user_id: uuid.UUID,
    group_by: str = "country",
) -> Dict[str, List[Trip]]:
    """
    Group user trips by 'country', 'status', or 'year'.
    """
    trips = await get_user_trips(db, user_id=user_id, sort_by="start_date_desc")
    grouped: Dict[str, List[Trip]] = {}

    for trip in trips:
        if group_by == "status":
            key = trip.status.value
        elif group_by == "year":
            key = str(trip.start_date.year)
        else:  # default by country
            key = trip.country

        if key not in grouped:
            grouped[key] = []
        grouped[key].append(trip)

    return grouped


async def get_trip_by_id(
    db: AsyncSession, trip_id: uuid.UUID, user_id: uuid.UUID
) -> Optional[Trip]:
    """Get a specific trip owned by user."""
    result = await db.execute(
        select(Trip).where(Trip.id == trip_id, Trip.user_id == user_id)
    )
    return result.scalar_one_or_none()


async def get_public_trip_by_id(
    db: AsyncSession, trip_id: uuid.UUID
) -> Optional[Trip]:
    """Get a specific trip by ID for public access."""
    result = await db.execute(
        select(Trip).where(Trip.id == trip_id)
    )
    return result.scalar_one_or_none()


async def update_trip(
    db: AsyncSession, trip: Trip, payload: TripUpdate
) -> Trip:
    """Update trip details."""
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(trip, field, value)

    db.add(trip)
    await db.flush()
    await db.refresh(trip)
    return trip


async def delete_trip(db: AsyncSession, trip: Trip) -> None:
    """Delete a trip."""
    await db.delete(trip)
    await db.flush()
