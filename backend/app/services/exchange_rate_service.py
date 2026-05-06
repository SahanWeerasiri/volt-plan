import httpx
import logging
from decimal import Decimal
from typing import Optional
from datetime import datetime, timedelta
from app.core.config import settings

logger = logging.getLogger(__name__)

# In-memory cache with TTL (in production, use Redis)
_rate_cache: dict = {"rate": None, "expires_at": None}


async def get_usd_lkr_rate() -> Decimal:
    """
    Fetch USD to LKR exchange rate.
    
    Uses exchangerate-api.com (free tier available).
    Cache TTL: 7 days
    Fallback: last known rate from reference_data_config or 300 as hardcoded default
    
    Returns:
        Exchange rate as Decimal
    """
    global _rate_cache
    
    # Check in-memory cache
    if _rate_cache["rate"] and _rate_cache["expires_at"] and datetime.utcnow() < _rate_cache["expires_at"]:
        return _rate_cache["rate"]
    
    try:
        # Use exchangerate-api.com (free tier: 1500 requests/month)
        url = "https://api.exchangerate-api.com/v4/latest/USD"
        
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url)
            response.raise_for_status()
            data = response.json()
            
            if "rates" in data and "LKR" in data["rates"]:
                rate = Decimal(str(data["rates"]["LKR"]))
                
                # Cache for 7 days
                _rate_cache["rate"] = rate
                _rate_cache["expires_at"] = datetime.utcnow() + timedelta(days=7)
                
                logger.info(f"Fetched USD/LKR rate: {rate}")
                return rate
    except Exception as e:
        logger.warning(f"Exchange rate API error: {e}. Attempting database fallback.")
    
    # Fallback: query reference_data_config for last known rate
    try:
        from sqlalchemy import select
        from app.db.session import AsyncSessionLocal
        from app.models.reference_data_config import ReferenceDataConfig
        
        async with AsyncSessionLocal() as session:
            result = await session.execute(select(ReferenceDataConfig).limit(1))
            config = result.scalar_one_or_none()
            if config and config.usd_lkr_rate:
                rate = Decimal(str(config.usd_lkr_rate))
                logger.info(f"Using fallback rate from DB: {rate}")
                return rate
    except Exception as e:
        logger.warning(f"Database fallback failed: {e}")
    
    # Hardcoded fallback
    logger.warning("Using hardcoded fallback rate: 300")
    return Decimal("300")
