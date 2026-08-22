import uuid
import bcrypt

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.user import UserCreate


# ─── Password hashing (Direct bcrypt for Python 3.12+ compatibility) ────────
def hash_password(plain_password: str) -> str:
    pwd_bytes = plain_password.encode("utf-8")[:72]
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    pwd_bytes = plain_password.encode("utf-8")[:72]
    hash_bytes = hashed_password.encode("utf-8")
    return bcrypt.checkpw(pwd_bytes, hash_bytes)


# ─── User queries ─────────────────────────────────────────────────────────────

async def get_user_by_email(db: AsyncSession, email: str) -> User | None:
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_id(db: AsyncSession, user_id: uuid.UUID) -> User | None:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


# ─── User creation ────────────────────────────────────────────────────────────

async def create_user(db: AsyncSession, payload: UserCreate) -> User:
    user = User(
        first_name=payload.first_name,
        last_name=payload.last_name,
        email=payload.email,
        phone_number=payload.phone_number,
        city=payload.city,
        country=payload.country,
        hashed_password=hash_password(payload.password),
        photo_url=payload.photo_url,
        additional_info=payload.additional_info,
    )
    db.add(user)
    await db.flush()   # assigns id without committing (commit happens in get_db)
    await db.refresh(user)
    return user


# ─── Authentication ───────────────────────────────────────────────────────────

async def authenticate_user(
    db: AsyncSession, email: str, password: str
) -> User | None:
    """Return user if credentials are valid, None otherwise."""
    user = await get_user_by_email(db, email)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user


async def update_user_password(
    db: AsyncSession, user: User, new_password: str
) -> None:
    """Update user's password with new hash."""
    user.hashed_password = hash_password(new_password)
    db.add(user)
    await db.flush()


async def update_user_photo(
    db: AsyncSession, user: User, photo_url: str
) -> User:
    """Update user's profile photo URL."""
    user.photo_url = photo_url
    db.add(user)
    await db.flush()
    await db.refresh(user)
    return user
