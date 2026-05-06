from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import verify_asgardio_token
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import AuthResponse, SyncUserRequest, UserOut, VerifyTokenResponse, LogoutResponse

router = APIRouter()


@router.post("/sync-user", response_model=AuthResponse)
async def sync_user(payload: SyncUserRequest, db: AsyncSession = Depends(get_db)):
    """
    Sync user from Asgardio after OAuth callback.
    
    Flow:
    1. Frontend calls Asgardio OAuth flow
    2. Asgardio redirects to frontend with token in callback
    3. Frontend calls this endpoint with Asgardio token
    4. Backend verifies token and extracts user claims
    5. Backend creates/updates user in database
    6. Returns user data to frontend
    
    Args:
        payload: Contains Asgardio token and optional user details
        db: Database session
    
    Returns:
        AuthResponse with user data and token
    """
    try:
        # Verify Asgardio token and extract claims
        claims = await verify_asgardio_token(payload.token)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {str(e)}"
        )
    
    # Extract essential claims from Asgardio token
    asgardio_user_id = claims.get("sub")
    email = claims.get("email")
    display_name = claims.get("name") or claims.get("preferred_username") or email.split("@")[0]
    company_name = payload.company_name or display_name or "Volt-Plan User"
    
    if not asgardio_user_id or not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token missing required claims (sub, email)"
        )
    
    # Check if user already exists
    result = await db.execute(select(User).where(User.asgardio_user_id == asgardio_user_id))
    user = result.scalar_one_or_none()
    
    if user:
        # Update existing user: last_login timestamp and optional details
        user.last_login = datetime.utcnow()
        
        # Update optional fields if provided
        if payload.company_name:
            user.company_name = payload.company_name
        if payload.sector:
            user.sector = payload.sector
        if payload.contact_name:
            user.contact_name = payload.contact_name
        if payload.phone:
            user.phone = payload.phone
    else:
        # Create new user with Asgardio identity and a safe fallback company name
        user = User(
            asgardio_user_id=asgardio_user_id,
            email=email,
            company_name=company_name,
            sector=payload.sector,
            contact_name=payload.contact_name,
            phone=payload.phone,
            role="corporate_client",  # Default role for new users
            is_verified=True,  # Asgardio handles verification
            last_login=datetime.utcnow(),
        )
        db.add(user)
    
    await db.commit()
    await db.refresh(user)
    
    return AuthResponse(
        access_token=payload.token,  # Return Asgardio token
        user=UserOut.model_validate(user),
        message="User synced successfully"
    )


@router.post("/verify-token", response_model=VerifyTokenResponse)
async def verify_token(token: str):
    """
    Verify an Asgardio token and return its claims.
    
    Args:
        token: Asgardio access/id token
    
    Returns:
        VerifyTokenResponse with token validity and claims
    """
    try:
        claims = await verify_asgardio_token(token)
        
        return VerifyTokenResponse(
            valid=True,
            user_id=claims.get("sub"),
            email=claims.get("email"),
            role=claims.get("role"),
            aud=claims.get("aud"),
            exp=claims.get("exp")
        )
    except Exception as e:
        return VerifyTokenResponse(
            valid=False,
            message=f"Token verification failed: {str(e)}"
        )


@router.post("/logout", response_model=LogoutResponse)
async def logout(current_user: User = Depends(get_current_user)):
    """
    Logout endpoint (mainly for backend tracking).
    Frontend should also clear Asgardio session and local token storage.
    
    Args:
        current_user: Current authenticated user
    
    Returns:
        LogoutResponse confirmation
    """
    # In a real implementation, you might want to:
    # 1. Invalidate tokens in a blacklist (if using internal tokens)
    # 2. Log logout event in audit trail
    # 3. Clear any server-side session data
    
    return LogoutResponse(message="Logged out successfully")
