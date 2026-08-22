from pydantic import BaseModel


class Token(BaseModel):
    """JWT token pair returned on login."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Claims extracted from a decoded JWT."""

    sub: str          # user UUID as string
    token_type: str   # "access" or "refresh"
    jti: str          # unique token ID for revocation tracking
