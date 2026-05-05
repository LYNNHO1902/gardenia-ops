"""Connexion SQLAlchemy à MySQL."""

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.config import get_settings

settings = get_settings()

# pool_pre_ping : évite les connexions mortes quand MySQL redémarre
_engine_kwargs: dict = {"pool_pre_ping": True}
if settings.DATABASE_URL.startswith("mysql"):
    _engine_kwargs.update(pool_recycle=3600, pool_size=10, max_overflow=20)

engine = create_engine(settings.DATABASE_URL, **_engine_kwargs)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
