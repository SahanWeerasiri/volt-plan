from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_serializer


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    company_name: str
    sector: str | None = None
    contact_name: str | None = None
    phone: str | None = None
    role: str
    is_verified: bool
    assigned_rep_id: UUID | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None

    @field_serializer("id", "assigned_rep_id")
    def serialize_uuid(self, value: UUID | None, _info) -> str | None:
        return str(value) if value else None


class SyncUserRequest(BaseModel):
    """
    Sync user from Asgardio after OAuth callback.
    The token will be verified and user claims extracted server-side.
    """
    token: str  # Asgardio access/id token
    company_name: str | None = None
    sector: str | None = None
    contact_name: str | None = None
    phone: str | None = None


class UserProfileUpdateRequest(BaseModel):
    company_name: str | None = Field(default=None, min_length=1, max_length=255)
    sector: str | None = Field(default=None, min_length=1, max_length=100)
    contact_name: str | None = Field(default=None, min_length=1, max_length=255)
    phone: str | None = Field(default=None, min_length=1, max_length=50)


class AuthResponse(BaseModel):
    """Response after successful authentication"""
    access_token: str  # Asgardio token (passed through or our JWT)
    user: UserOut
    message: str = "Authentication successful"


class VerifyTokenResponse(BaseModel):
    """Response for token verification"""
    valid: bool
    user_id: UUID | None = None
    email: str | None = None
    role: str | None = None
    aud: str | None = None  # Asgardio client ID
    exp: int | None = None  # Token expiration


class LogoutResponse(BaseModel):
    """Response for logout"""
    message: str = "Logged out successfully"
