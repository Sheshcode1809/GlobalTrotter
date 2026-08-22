from app.routers.auth import router as auth_router
from app.routers.landing import router as landing_router
from app.routers.trips import router as trips_router

__all__ = ["auth_router", "landing_router", "trips_router"]
