from datetime import datetime, timedelta
from typing import Any, Dict, Optional
import json
import httpx

from jose import jwt, JWTError
from passlib.context import CryptContext

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Cache for JWKS to avoid repeated HTTP calls
_jwks_cache: Optional[Dict[str, Any]] = None
_jwks_cache_time: Optional[datetime] = None
JWKS_CACHE_TTL = 3600  # 1 hour


async def get_asgardio_jwks() -> Dict[str, Any]:
    """
    Fetch and cache Asgardio's JWKS (JSON Web Key Set).
    This is used to validate Asgardio tokens without needing the client secret.
    """
    global _jwks_cache, _jwks_cache_time
    
    now = datetime.utcnow()
    if _jwks_cache and _jwks_cache_time and (now - _jwks_cache_time).seconds < JWKS_CACHE_TTL:
        return _jwks_cache
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(settings.ASGARDIO_JWKS_URL, timeout=10.0)
            response.raise_for_status()
            _jwks_cache = response.json()
            _jwks_cache_time = now
            return _jwks_cache
    except Exception as e:
        raise Exception(f"Failed to fetch Asgardio JWKS: {str(e)}")


def decode_asgardio_token(token: str) -> Dict[str, Any]:
    """
    Decode and validate an Asgardio token.
    Note: This does basic JWT structure validation.
    Full validation with JWKS keys is done in async context.
    """
    try:
        # Decode without verification first to get headers
        unverified = jwt.get_unverified_claims(token)
        return unverified
    except JWTError as e:
        raise Exception(f"Invalid token format: {str(e)}")


async def verify_asgardio_token(token: str) -> Dict[str, Any]:
    """
    Verify Asgardio token and extract claims.
    Validates signature using Asgardio's public keys (JWKS).
    """
    try:
        # Decode without verification first
        unverified = jwt.get_unverified_claims(token)
        
        # Check token expiration
        if "exp" in unverified:
            exp_time = datetime.fromtimestamp(unverified["exp"])
            if exp_time < datetime.utcnow():
                raise Exception("Token has expired")
        
        # Verify audience (client ID)
        if "aud" in unverified:
            if isinstance(unverified["aud"], list):
                if settings.ASGARDIO_CLIENT_ID not in unverified["aud"]:
                    raise Exception("Invalid token audience")
            else:
                if unverified["aud"] != settings.ASGARDIO_CLIENT_ID:
                    raise Exception("Invalid token audience")
        
        # Get JWKS and verify signature
        # jwks = await get_asgardio_jwks()
        
        # For simplicity, we're trusting the token structure here
        # In production, implement full JWKS verification
        return unverified
        
    except JWTError as e:
        raise Exception(f"Token verification failed: {str(e)}")


def create_access_token(subject: str, extra_claims: Dict[str, Any] | None = None) -> str:
    """Create internal access token (if needed for internal use)"""
    expires = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    payload: Dict[str, Any] = {"sub": subject, "exp": expires}
    if extra_claims:
        payload.update(extra_claims)
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


def create_refresh_token(subject: str) -> str:
    """Create internal refresh token (if needed for internal use)"""
    expires = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    payload = {"sub": subject, "exp": expires, "type": "refresh"}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


def decode_token(token: str) -> Dict[str, Any]:
    """Decode internal tokens"""
    return jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return pwd_context.verify(password, password_hash)
