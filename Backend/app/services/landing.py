import uuid
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.banner import Banner
from app.models.destination import Destination
from app.schemas.destination import DestinationCreate


async def get_active_banners(db: AsyncSession) -> list[Banner]:
    """Get all active hero banners for landing page."""
    result = await db.execute(
        select(Banner).where(Banner.is_active == True).order_by(Banner.created_at.desc())
    )
    return list(result.scalars().all())


async def get_top_regional_selections(db: AsyncSession) -> list[Destination]:
    """Get top regional selections for landing page grid."""
    result = await db.execute(
        select(Destination)
        .where(Destination.is_top_selection == True)
        .order_by(Destination.name.asc())
    )
    return list(result.scalars().all())


async def get_all_destinations(
    db: AsyncSession,
    search: str | None = None,
    region: str | None = None,
) -> list[Destination]:
    """Get all destinations with optional search and region filters."""
    query = select(Destination)
    if search:
        term = f"%{search}%"
        query = query.where(
            or_(
                Destination.name.ilike(term),
                Destination.region_name.ilike(term),
                Destination.description.ilike(term),
            )
        )
    if region:
        query = query.where(Destination.region_name.ilike(f"%{region}%"))

    query = query.order_by(Destination.name.asc())
    result = await db.execute(query)
    return list(result.scalars().all())


async def get_destination_by_id(db: AsyncSession, destination_id: uuid.UUID) -> Destination | None:
    """Get destination by ID."""
    result = await db.execute(select(Destination).where(Destination.id == destination_id))
    return result.scalar_one_or_none()


async def create_destination(db: AsyncSession, payload: DestinationCreate) -> Destination:
    """Create a new destination record."""
    destination = Destination(
        name=payload.name,
        region_name=payload.region_name,
        image_url=payload.image_url,
        description=payload.description,
        rating=payload.rating,
        estimated_budget=payload.estimated_budget,
        is_top_selection=payload.is_top_selection,
    )
    db.add(destination)
    await db.commit()
    await db.refresh(destination)
    return destination
