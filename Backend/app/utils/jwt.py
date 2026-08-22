import uuid
from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.config import settings
from app.schemas.token import TokenData

# ─── Security scheme ──────────────────────────────────────────────────────────
bearer_scheme = HTTPBearer()

# ─── Whitelisted algorithms (jwt-security skill: never accept 'none') ─────────
ALLOWED_ALGORITHMS = [settings.ALGORITHM]


def _build_payload(
    subject: str,
    token_type: str,
    expires_delta: timedelta,
) -> dict:
    """Build a JWT payload with required security claims."""
    now = datetime.now(timezone.utc)
    return {
        "iss": settings.APP_NAME,          # issuer
        "sub": subject,                    # user UUID
        "aud": settings.APP_NAME,          # audience
        "iat": now,                        # issued at
        "nbf": now,                        # not before
        "exp": now + expires_delta,        # expiration
        "jti": str(uuid.uuid4()),          # unique token ID (revocation support)
        "token_type": token_type,
    }


def create_access_token(subject: str) -> str:
    """Create a short-lived access token (15 minutes per jwt-security skill)."""
    payload = _build_payload(
        subject=subject,
        token_type="access",
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(subject: str) -> str:
    """Create a long-lived refresh token (7 days) with unique jti for rotation."""
    payload = _build_payload(
        subject=subject,
        token_type="refresh",
        expires_delta=timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
    )
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_password_reset_token(subject: str) -> str:
    """Create a short-lived password reset token (15 minutes)."""
    payload = _build_payload(
        subject=subject,
        token_type="password_reset",
        expires_delta=timedelta(minutes=settings.RESET_PASSWORD_TOKEN_EXPIRE_MINUTES),
    )
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def verify_token(token: str, expected_type: str) -> TokenData:
    """
    Verify and decode a JWT.

    Validates:
    - Signature
    - Expiration (exp)
    - Issuer (iss)
    - Audience (aud)
    - Algorithm whitelist (guards against alg:none and confusion attacks)
    - token_type claim matches expected_type
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=ALLOWED_ALGORITHMS,    # whitelist — never accept 'none'
            issuer=settings.APP_NAME,
            audience=settings.APP_NAME,
            options={"verify_exp": True},
        )
    except JWTError:
        raise credentials_exception

    sub: str | None = payload.get("sub")
    jti: str | None = payload.get("jti")
    token_type: str | None = payload.get("token_type")

    if not sub or not jti or token_type != expected_type:
        raise credentials_exception

    return TokenData(sub=sub, token_type=token_type, jti=jti)


async def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> str:
    """FastAPI dependency — extracts and validates the Bearer access token."""
    token_data = verify_token(credentials.credentials, expected_type="access")
    return token_data.sub
