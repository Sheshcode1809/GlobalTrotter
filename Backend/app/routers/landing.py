import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.banner import BannerResponse
from app.schemas.destination import DestinationCreate, DestinationResponse
from app.services.landing import (
    create_destination,
    get_active_banners,
    get_all_destinations,
    get_destination_by_id,
    get_top_regional_selections,
)

router = APIRouter(prefix="/landing", tags=["Landing Page & Destinations"])


@router.get(
    "/banners",
    response_model=List[BannerResponse],
    summary="Get active hero banners for main landing page",
)
async def list_banners(
    db: AsyncSession = Depends(get_db),
) -> List[BannerResponse]:
    banners = await get_active_banners(db)
    return [BannerResponse.model_validate(b) for b in banners]


@router.get(
    "/regional-selections",
    response_model=List[DestinationResponse],
    summary="Get top regional selections for main landing page grid",
)
async def list_top_regions(
    db: AsyncSession = Depends(get_db),
) -> List[DestinationResponse]:
    regions = await get_top_regional_selections(db)
    return [DestinationResponse.model_validate(r) for r in regions]


@router.get(
    "/destinations",
    response_model=List[DestinationResponse],
    summary="List and search all destinations",
)
async def list_destinations(
    search: Optional[str] = Query(None, description="Search term for city, country, or description"),
    region: Optional[str] = Query(None, description="Filter by region (e.g. Europe, Asia)"),
    db: AsyncSession = Depends(get_db),
) -> List[DestinationResponse]:
    destinations = await get_all_destinations(db, search=search, region=region)
    return [DestinationResponse.model_validate(d) for d in destinations]


@router.get(
    "/destinations/{destination_id}",
    response_model=DestinationResponse,
    summary="Get destination details by ID",
)
async def get_destination_details(
    destination_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> DestinationResponse:
    destination = await get_destination_by_id(db, destination_id)
    if not destination:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Destination not found.",
        )
    return DestinationResponse.model_validate(destination)


@router.post(
    "/destinations",
    response_model=DestinationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new destination",
)
async def add_destination(
    payload: DestinationCreate,
    db: AsyncSession = Depends(get_db),
) -> DestinationResponse:
    destination = await create_destination(db, payload)
    return DestinationResponse.model_validate(destination)
