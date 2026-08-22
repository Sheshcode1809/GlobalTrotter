import os
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import EmailStr
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.schemas.token import Token, TokenData
from app.schemas.user import (
    UserCreate,
    UserLogin,
    UserResponse,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    ResetPasswordRequest,
    MessageResponse,
)
from app.services.auth import (
    authenticate_user,
    create_user,
    get_user_by_email,
    get_user_by_id,
    update_user_password,
    update_user_photo,
)
from app.utils.jwt import (
    create_access_token,
    create_refresh_token,
    create_password_reset_token,
    get_current_user_id,
    verify_token,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


async def _save_uploaded_photo(file: UploadFile) -> str:
    """Validate and save an uploaded photo file, returning the static URL."""
    allowed_types = ["image/jpeg", "image/png", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPEG, PNG, and WebP images are allowed.",
        )

    contents = await file.read()
    if len(contents) > settings.MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds maximum limit of 5MB.",
        )

    ext_map = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
    ext = ext_map.get(file.content_type, ".jpg")
    filename = f"{uuid.uuid4()}{ext}"
    photos_dir = os.path.join(settings.UPLOAD_DIR, "photos")
    os.makedirs(photos_dir, exist_ok=True)

    file_path = os.path.join(photos_dir, filename)
    with open(file_path, "wb") as f:
        f.write(contents)

    return f"/static/uploads/photos/{filename}"


# ─── POST /auth/signup ────────────────────────────────────────────────────────

@router.post(
    "/signup",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user (with optional profile photo file upload)",
)
async def signup(
    first_name: str = Form(..., min_length=1, max_length=100),
    last_name: str = Form(..., min_length=1, max_length=100),
    email: EmailStr = Form(...),
    phone_number: str = Form(..., min_length=7, max_length=20),
    city: str = Form(..., min_length=1, max_length=100),
    country: str = Form(..., min_length=1, max_length=100),
    password: str = Form(..., min_length=8, max_length=128),
    additional_info: str | None = Form(default=None),
    photo: UploadFile | None = File(default=None),
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    existing = await get_user_by_email(db, email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    photo_url = None
    if photo and photo.filename:
        photo_url = await _save_uploaded_photo(photo)

    payload = UserCreate(
        first_name=first_name,
        last_name=last_name,
        email=email,
        phone_number=phone_number,
        city=city,
        country=country,
        password=password,
        photo_url=photo_url,
        additional_info=additional_info,
    )

    user = await create_user(db, payload)
    return UserResponse.model_validate(user)


# ─── POST /auth/login ─────────────────────────────────────────────────────────

@router.post(
    "/login",
    response_model=Token,
    summary="Login and receive JWT tokens",
)
async def login(
    payload: UserLogin,
    db: AsyncSession = Depends(get_db),
) -> Token:
    user = await authenticate_user(db, payload.email, payload.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated.",
        )

    subject = str(user.id)
    return Token(
        access_token=create_access_token(subject),
        refresh_token=create_refresh_token(subject),
    )


# ─── POST /auth/refresh ───────────────────────────────────────────────────────

@router.post(
    "/refresh",
    response_model=Token,
    summary="Refresh access token using a valid refresh token",
)
async def refresh_token(
    refresh_token_body: dict,
    db: AsyncSession = Depends(get_db),
) -> Token:
    token: str | None = refresh_token_body.get("refresh_token")
    if not token:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="refresh_token field is required.",
        )

    token_data: TokenData = verify_token(token, expected_type="refresh")

    # Verify user still exists and is active
    user = await get_user_by_id(db, uuid.UUID(token_data.sub))
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive.",
        )

    # Issue new token pair (refresh token rotation per jwt-security skill)
    subject = str(user.id)
    return Token(
        access_token=create_access_token(subject),
        refresh_token=create_refresh_token(subject),
    )


# ─── GET /auth/me ─────────────────────────────────────────────────────────────

@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current authenticated user profile",
)
async def get_me(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    user = await get_user_by_id(db, uuid.UUID(user_id))
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )
    return UserResponse.model_validate(user)


# ─── POST /auth/forgot-password ──────────────────────────────────────────────

@router.post(
    "/forgot-password",
    response_model=ForgotPasswordResponse,
    summary="Request a password reset token",
)
async def forgot_password(
    payload: ForgotPasswordRequest,
    db: AsyncSession = Depends(get_db),
) -> ForgotPasswordResponse:
    user = await get_user_by_email(db, payload.email)
    generic_msg = "If an account with this email exists, a password reset token has been generated."
    
    if not user or not user.is_active:
        # Uniform message to prevent email enumeration attacks
        return ForgotPasswordResponse(message=generic_msg, reset_token=None)

    reset_token = create_password_reset_token(str(user.id))
    return ForgotPasswordResponse(
        message=generic_msg,
        reset_token=reset_token,
    )


# ─── POST /auth/reset-password ───────────────────────────────────────────────

@router.post(
    "/reset-password",
    response_model=MessageResponse,
    summary="Reset password using a valid password reset token",
)
async def reset_password(
    payload: ResetPasswordRequest,
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    token_data: TokenData = verify_token(payload.token, expected_type="password_reset")

    user = await get_user_by_id(db, uuid.UUID(token_data.sub))
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid token or user account inactive.",
        )

    await update_user_password(db, user, payload.new_password)
    return MessageResponse(message="Password updated successfully.")


# ─── POST /auth/me/photo ──────────────────────────────────────────────────────

@router.post(
    "/me/photo",
    response_model=UserResponse,
    summary="Upload or update user profile picture",
)
async def upload_profile_photo(
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    user = await get_user_by_id(db, uuid.UUID(user_id))
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )

    photo_url = await _save_uploaded_photo(file)
    updated_user = await update_user_photo(db, user, photo_url)
    return UserResponse.model_validate(updated_user)
