from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: EmailStr
    company_name: str
    sector: str | None = None
    contact_name: str | None = None
    phone: str | None = None
    role: str
    is_verified: bool
    assigned_rep_id: str | None = None


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    company_name: str
    sector: str | None = None
    contact_name: str | None = None
    phone: str | None = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    expires_at: datetime
    user: UserOut


class VerifyEmailResponse(BaseModel):
    verified: bool
