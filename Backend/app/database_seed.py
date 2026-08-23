import logging
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.banner import Banner
from app.models.destination import Destination

logger = logging.getLogger("uvicorn")


async def seed_initial_data(db: AsyncSession) -> None:
    """Seed initial banners and top regional & city destinations if not present."""

    # 1. Seed Banners
    banner_result = await db.execute(select(Banner))
    existing_banners = banner_result.scalars().all()

    if not existing_banners:
        sample_banners = [
            Banner(
                title="Discover Kyoto’s Hidden Temples & Cherry Blossoms",
                subtitle="Explore ancient traditions and serene gardens this spring.",
                image_url="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1200",
                target_url="https://globetrotter.example.com/explore/kyoto",
                is_active=True,
            ),
            Banner(
                title="Alpine Adventures in the Swiss Alps",
                subtitle="Skiing, hiking, and breathtaking mountain vistas await.",
                image_url="https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?q=80&w=1200",
                target_url="https://globetrotter.example.com/explore/alps",
                is_active=True,
            ),
            Banner(
                title="Unwind on the Shores of Santorini, Greece",
                subtitle="White-washed villas, Mediterranean breezes, and sunset views.",
                image_url="https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=80&w=1200",
                target_url="https://globetrotter.example.com/explore/santorini",
                is_active=True,
            ),
        ]
        db.add_all(sample_banners)
        logger.info("Seeded initial landing banners.")

    # 2. Seed Top Destinations (Regions & Cities)
    dest_result = await db.execute(select(Destination))
    existing_dests = dest_result.scalars().all()

    if not existing_dests:
        sample_destinations = [
            # Top Regions
            Destination(
                name="Europe",
                region_name="Europe",
                image_url="https://images.unsplash.com/photo-1516483638261-f4dbaf036963?q=80&w=600",
                description="Historic cities, rich culture, stunning architecture, and diverse cuisines.",
                rating=4.9,
                estimated_budget=150000.0,
                is_top_selection=True,
            ),
            Destination(
                name="Asia-Pacific",
                region_name="Asia",
                image_url="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=600",
                description="Modern metropolises, tranquil temples, tropical islands, and legendary food scenes.",
                rating=4.8,
                estimated_budget=80000.0,
                is_top_selection=True,
            ),
            Destination(
                name="Latin America",
                region_name="South America",
                image_url="https://images.unsplash.com/photo-1526392060635-9d6019884377?q=80&w=600",
                description="Lush rainforests, ancient ruins, vibrant festivals, and dramatic landscapes.",
                rating=4.9,
                estimated_budget=120000.0,
                is_top_selection=True,
            ),
            Destination(
                name="North America",
                region_name="North America",
                image_url="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=600",
                description="Vast national parks, iconic coastlines, and bustling cosmopolitan hubs.",
                rating=4.7,
                estimated_budget=180000.0,
                is_top_selection=True,
            ),
            Destination(
                name="Middle East & Africa",
                region_name="Africa",
                image_url="https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?q=80&w=600",
                description="Untamed wildlife safaris, golden desert dunes, and ancient wonders.",
                rating=4.9,
                estimated_budget=110000.0,
                is_top_selection=True,
            ),
            # Cities
            Destination(
                name="Tokyo, Japan",
                region_name="Asia",
                image_url="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=600",
                description="Futuristic skyscrapers, historic shrines, world-class dining, and neon nightscapes.",
                rating=4.9,
                estimated_budget=120000.0,
                is_top_selection=False,
            ),
            Destination(
                name="Paris, France",
                region_name="Europe",
                image_url="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=600",
                description="The city of light, art, fashion, gastronomy, and iconic monuments like the Eiffel Tower.",
                rating=4.8,
                estimated_budget=140000.0,
                is_top_selection=False,
            ),
            Destination(
                name="Goa, India",
                region_name="Asia",
                image_url="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=600",
                description="Golden sandy beaches, vibrant nightlife, Portuguese heritage, and seafood delights.",
                rating=4.7,
                estimated_budget=30000.0,
                is_top_selection=False,
            ),
            Destination(
                name="Manali, India",
                region_name="Asia",
                image_url="https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?q=80&w=600",
                description="Snow-capped Himalayan peaks, pine forests, adventure sports, and serene valley breezes.",
                rating=4.8,
                estimated_budget=45000.0,
                is_top_selection=False,
            ),
            Destination(
                name="New York City, USA",
                region_name="North America",
                image_url="https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=600",
                description="The big apple featuring Times Square, Central Park, Broadway shows, and skyline views.",
                rating=4.8,
                estimated_budget=170000.0,
                is_top_selection=False,
            ),
        ]
        db.add_all(sample_destinations)
        logger.info("Seeded initial regional & city destinations.")

    await db.commit()
