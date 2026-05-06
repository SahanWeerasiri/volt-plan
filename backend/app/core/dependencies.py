from typing import AsyncGenerator

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.security import decode_token, verify_asgardio_token
from app.db.session import get_db
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/sync-user")


async def get_current_user(
	token: str = Depends(oauth2_scheme),
	db: AsyncSession = Depends(get_db),
) -> User:
	"""
	Extract current user from Asgardio token.
	Token is verified and user is looked up from database.
	"""
	try:
		# Verify Asgardio token
		claims = await verify_asgardio_token(token)
	except Exception as exc:
		raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token") from exc

	# Extract Asgardio user ID (typically the 'sub' claim)
	asgardio_user_id = claims.get("sub")
	if not asgardio_user_id:
		raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token: missing user ID")

	# Look up user in database by Asgardio user ID
	result = await db.execute(select(User).where(User.asgardio_user_id == asgardio_user_id))
	user = result.scalar_one_or_none()
	if not user:
		raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found in database")
	return user


async def get_optional_user(
	token: str | None = Depends(oauth2_scheme),
	db: AsyncSession = Depends(get_db),
) -> User | None:
	"""
	Optionally get current user if token is provided.
	Returns None if token is invalid or missing.
	"""
	if not token:
		return None
	
	try:
		return await get_current_user(token, db)
	except HTTPException:
		return None


async def require_admin(current_user: User = Depends(get_current_user)) -> User:
	if current_user.role != "admin":
		raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
	return current_user


async def require_sales_rep_or_admin(current_user: User = Depends(get_current_user)) -> User:
	if current_user.role not in {"sales_rep", "admin"}:
		raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient role")
	return current_user
