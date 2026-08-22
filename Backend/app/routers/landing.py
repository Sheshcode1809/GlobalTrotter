from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.banner import BannerResponse
from app.schemas.destination import DestinationResponse
from app.services.landing import get_active_banners, get_top_regional_selections

router = APIRouter(prefix="/landing", tags=["Landing Page"])


@router.get(
    "/banners",
    response_model=list[BannerResponse],
    summary="Get active hero banners for main landing page",
)
async def list_banners(
    db: AsyncSession = Depends(get_db),
) -> list[BannerResponse]:
    banners = await get_active_banners(db)
    return [BannerResponse.model_validate(b) for b in banners]


@router.get(
    "/regional-selections",
    response_model=list[DestinationResponse],
    summary="Get top regional selections for main landing page",
)
async def list_top_regions(
    db: AsyncSession = Depends(get_db),
) -> list[DestinationResponse]:
    regions = await get_top_regional_selections(db)
    return [DestinationResponse.model_validate(r) for r in regions]
