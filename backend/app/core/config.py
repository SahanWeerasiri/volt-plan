from pathlib import Path
from typing import List

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

class Settings(BaseSettings):
    DATABASE_URL: str
    REDIS_URL: str
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    BCRYPT_COST: int = 12
    
    # Asgardeo OAuth / token validation configuration
    ASGARDIO_CLIENT_ID: str
    ASGARDIO_BASE_URL: str  # e.g., https://asgardio.example.com
    ASGARDIO_JWKS_URL: str = ""  # Will be constructed from ASGARDIO_BASE_URL if empty
    
    GOOGLE_API_TOKEN: str = Field(
        default="",
        validation_alias=AliasChoices("GOOGLE_API_TOKEN", "GOOGLE_DRIVE_TOKEN"),
    )
    GOOGLE_DRIVE_FOLDER_ID: str = ""
    ELEVATION_API_URL: str = ""
    EXCHANGE_RATE_API_URL: str = ""
    EXCHANGE_RATE_API_KEY: str = ""
    SENDGRID_API_KEY: str = ""
    FROM_EMAIL: str = ""
    ENVIRONMENT: str = "development"
    FRONTEND_APP_URL: str = "http://localhost:5173"
    CORS_ORIGINS: List[str] = []
    DATA_EXPORT_LINK_EXPIRY_HOURS: int = 1
    DATA_EXPORT_QUEUE_POLL_SECONDS: int = 300

    def __init__(self, **data):
        super().__init__(**data)
        # Auto-construct the JWKS URL if not provided
        if not self.ASGARDIO_JWKS_URL and self.ASGARDIO_BASE_URL:
            self.ASGARDIO_JWKS_URL = f"{self.ASGARDIO_BASE_URL}/oauth2/jwks"

    class Config:
        env_file = ".env"

settings = Settings()
