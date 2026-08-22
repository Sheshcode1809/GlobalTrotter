import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.trip import Trip
from app.schemas.trip import TripCreate


async def create_trip(db: AsyncSession, user_id: uuid.UUID, payload: TripCreate) -> Trip:
    name = payload.name or payload.trip_name or "My Trip"
    start_date = payload.start_date or payload.start_date_alias or ""
    end_date = payload.end_date or payload.end_date_alias or ""

    trip = Trip(
        user_id=user_id,
        name=name,
        place=payload.place,
        start_date=start_date,
        end_date=end_date,
        cover_image=payload.cover_image,
    )
    db.add(trip)
    await db.commit()
    await db.refresh(trip)
    return trip


async def get_user_trips(db: AsyncSession, user_id: uuid.UUID) -> list[Trip]:
    stmt = select(Trip).where(Trip.user_id == user_id).order_by(Trip.created_at.desc())
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_trip_by_id(db: AsyncSession, trip_id: uuid.UUID, user_id: uuid.UUID) -> Trip | None:
    stmt = select(Trip).where(Trip.id == trip_id, Trip.user_id == user_id)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()
