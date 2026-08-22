from app.routers.auth import router as auth_router
from app.routers.landing import router as landing_router
from app.routers.trips import router as trips_router
from app.routers.community import router as community_router
from app.routers.analytics import router as analytics_router
from app.routers.admin import router as admin_router

__all__ = [
    "auth_router",
    "landing_router",
    "trips_router",
    "community_router",
    "analytics_router",
    "admin_router",
]
