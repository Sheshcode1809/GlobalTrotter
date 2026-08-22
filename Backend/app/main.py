import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import AsyncSessionLocal, engine, Base
from app.database_seed import seed_initial_data
from app.routers import auth_router, landing_router, trips_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown lifecycle (fastapi-python skill: prefer lifespan)."""
    # Ensure upload directory exists
    photos_dir = os.path.join(settings.UPLOAD_DIR, "photos")
    os.makedirs(photos_dir, exist_ok=True)

    # Startup — create tables if they don't exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed initial landing data
    async with AsyncSessionLocal() as session:
        await seed_initial_data(session)

    yield
    # Shutdown — dispose engine
    await engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="GlobalTrotter API — Authentication, Landing Page, and Trip Planner",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ─── Static files ─────────────────────────────────────────────────────────────
os.makedirs(os.path.join(settings.UPLOAD_DIR, "photos"), exist_ok=True)
app.mount("/static/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="static_uploads")

# ─── CORS middleware ──────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(landing_router)
app.include_router(trips_router)


# ─── Health check ─────────────────────────────────────────────────────────────
@app.get("/health", tags=["Health"], summary="Service health check")
async def health() -> dict:
    return {"status": "ok", "version": settings.APP_VERSION}
