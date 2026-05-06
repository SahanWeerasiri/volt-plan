import httpx
import logging
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel

logger = logging.getLogger(__name__)


class ElevationResult(BaseModel):
    elevation_gain_m: Decimal
    elevation_loss_m: Decimal
    route_distance_km: Decimal


async def get_route_elevation(
    start_lat: float,
    start_lon: float,
    end_lat: float,
    end_lon: float,
    api_key: Optional[str] = None,
) -> ElevationResult:
    """
    Fetch elevation gain/loss for a route using Open-Elevation API.
    Fallback: flat terrain if API unavailable.
    
    Args:
        start_lat, start_lon: Start coordinates
        end_lat, end_lon: End coordinates
        api_key: Optional API key (not used by open-elevation, but for future APIs)
    
    Returns:
        ElevationResult with gain/loss in meters
    """
    try:
        # Use Open-Elevation API (free, no auth required)
        url = "https://api.open-elevation.com/api/v1/lookup"
        params = {
            "locations": f"{start_lat},{start_lon}|{end_lat},{end_lon}"
        }
        
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            if data.get("results") and len(data["results"]) >= 2:
                start_elev = Decimal(str(data["results"][0].get("elevation", 0)))
                end_elev = Decimal(str(data["results"][1].get("elevation", 0)))
                
                # Simple approximation: gain if going up, loss if going down
                diff = end_elev - start_elev
                gain = diff if diff > 0 else Decimal(0)
                loss = -diff if diff < 0 else Decimal(0)
                
                # Rough distance approximation using haversine
                import math
                R = 6371  # Earth radius in km
                lat1, lon1 = math.radians(start_lat), math.radians(start_lon)
                lat2, lon2 = math.radians(end_lat), math.radians(end_lon)
                dlat = lat2 - lat1
                dlon = lon2 - lon1
                a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
                c = 2 * math.asin(math.sqrt(a))
                distance = Decimal(str(R * c))
                
                return ElevationResult(
                    elevation_gain_m=gain,
                    elevation_loss_m=loss,
                    route_distance_km=distance
                )
    except Exception as e:
        logger.warning(f"Elevation API error: {e}. Using flat terrain fallback.")
    
    # Fallback: flat terrain
    return ElevationResult(
        elevation_gain_m=Decimal(0),
        elevation_loss_m=Decimal(0),
        route_distance_km=Decimal(0)
    )
