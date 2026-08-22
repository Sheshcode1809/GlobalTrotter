from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.banner import Banner
from app.models.destination import Destination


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
