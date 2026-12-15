from functools import lru_cache

from sqlalchemy import create_engine

from app.config import settings


@lru_cache
def get_engine():
    return create_engine(settings.database_url, pool_pre_ping=True)
