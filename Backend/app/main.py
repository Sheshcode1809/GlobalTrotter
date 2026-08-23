import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import AsyncSessionLocal, engine, Base
from app.database_seed import seed_initial_data
from app.routers import (
    auth_router,
    landing_router,
    trips_router,
    community_router,
    analytics_router,
    admin_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown lifecycle."""
    try:
        photos_dir = os.path.join(settings.UPLOAD_DIR, "photos")
        os.makedirs(photos_dir, exist_ok=True)
    except Exception:
        pass

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        await seed_initial_data(session)

    yield
    await engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="GlobeTrotter API — Fullstack Travel Application Backend",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ── Static files ─────────────────────────────────────────────────────────────
try:
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "photos"), exist_ok=True)
    app.mount("/static/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="static_uploads")
except Exception:
    pass

# ── CORS middleware ──────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ──────────────────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(landing_router)
app.include_router(trips_router)
app.include_router(community_router)
app.include_router(analytics_router)
app.include_router(admin_router)


# ── Health check ─────────────────────────────────────────────────────────────
@app.get("/health", tags=["Health"], summary="Service health check")
async def health() -> dict:
    return {"status": "ok", "version": settings.APP_VERSION}
