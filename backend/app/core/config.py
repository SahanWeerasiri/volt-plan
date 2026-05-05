from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    DATABASE_URL: str
    REDIS_URL: str
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    BCRYPT_COST: int = 12
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_REGION: str = "ap-south-1"
    S3_BUCKET_NAME: str = ""
    GOOGLE_OAUTH_CLIENT_ID: str = ""
    GOOGLE_OAUTH_CLIENT_SECRET: str = ""
    GOOGLE_OAUTH_REFRESH_TOKEN: str = ""
    GOOGLE_OAUTH_REDIRECT_URI: str = ""
    GOOGLE_DRIVE_FOLDER_ID: str = ""
    ELEVATION_API_URL: str = ""
    EXCHANGE_RATE_API_URL: str = ""
    EXCHANGE_RATE_API_KEY: str = ""
    SENDGRID_API_KEY: str = ""
    FROM_EMAIL: str = ""
    GOOGLE_OAUTH_CLIENT_ID: str = ""
    GOOGLE_OAUTH_CLIENT_SECRET: str = ""
    GOOGLE_OAUTH_REFRESH_TOKEN: str = ""
    GOOGLE_DRIVE_FOLDER_ID: str = ""
    ENVIRONMENT: str = "development"
    CORS_ORIGINS: List[str] = []

    class Config:
        env_file = ".env"

settings = Settings()
