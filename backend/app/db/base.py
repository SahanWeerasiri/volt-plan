# Declarative base for all ORM models
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# Ensure models are registered for metadata
from app import models  # noqa: F401
