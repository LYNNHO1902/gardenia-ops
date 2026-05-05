"""Modèles SQLAlchemy — miroir du schéma MySQL (database/init.sql)."""
from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(120), nullable=False)
    role = Column(Enum("user", "admin", name="user_role"), nullable=False, default="user")
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    garden = relationship("UserPlant", back_populates="user", cascade="all, delete-orphan")
    posts = relationship("ForumPost", back_populates="author", cascade="all, delete-orphan")


class Plant(Base):
    __tablename__ = "plants"

    id = Column(Integer, primary_key=True, index=True)
    common_name = Column(String(120), nullable=False, index=True)
    scientific_name = Column(String(160), nullable=False)
    family = Column(String(80), nullable=True, index=True)
    description = Column(Text, nullable=False)
    image_url = Column(String(512), nullable=True)
    light = Column(Enum("low", "medium", "bright", "direct", name="plant_light"), nullable=False, default="medium")
    watering = Column(Enum("low", "medium", "high", name="plant_watering"), nullable=False, default="medium")
    difficulty = Column(Enum("easy", "moderate", "hard", name="plant_difficulty"), nullable=False, default="easy")
    indoor = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())


class UserPlant(Base):
    __tablename__ = "user_plants"
    __table_args__ = (UniqueConstraint("user_id", "plant_id", name="uniq_user_plant"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    plant_id = Column(Integer, ForeignKey("plants.id", ondelete="CASCADE"), nullable=False)
    nickname = Column(String(120), nullable=True)
    notes = Column(Text, nullable=True)
    added_at = Column(DateTime, nullable=False, server_default=func.now())

    user = relationship("User", back_populates="garden")
    plant = relationship("Plant")


class ForumPost(Base):
    __tablename__ = "forum_posts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    body = Column(Text, nullable=False)
    category = Column(String(60), nullable=False, default="general", index=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now(), index=True)

    author = relationship("User", back_populates="posts")