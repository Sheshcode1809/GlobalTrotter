import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.trip import TripCreate, TripResponse
from app.services.trip import create_trip, get_trip_by_id, get_user_trips
from app.utils.jwt import get_current_user_id

router = APIRouter(prefix="/trips", tags=["Trips"])


@router.get("", response_model=list[TripResponse], summary="Get all trips for current user")
async def list_trips(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> list[TripResponse]:
    trips = await get_user_trips(db, uuid.UUID(user_id))
    return [TripResponse.model_validate(t) for t in trips]


@router.post(
    "",
    response_model=TripResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new trip",
)
async def new_trip(
    payload: TripCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> TripResponse:
    trip = await create_trip(db, uuid.UUID(user_id), payload)
    return TripResponse.model_validate(trip)


@router.get("/{trip_id}", response_model=TripResponse, summary="Get a trip by ID")
async def get_trip(
    trip_id: uuid.UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> TripResponse:
    trip = await get_trip_by_id(db, trip_id, uuid.UUID(user_id))
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")
    return TripResponse.model_validate(trip)
