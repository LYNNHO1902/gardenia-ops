"""Schémas Pydantic : validation des entrées et sérialisation des sorties."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# -- Users ------------------------------------------------------------------
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=120)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    role: Literal["user", "admin"]
    created_at: datetime


# -- Plants -----------------------------------------------------------------
class PlantOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    common_name: str
    scientific_name: str
    family: str | None = None
    description: str
    image_url: str | None = None
    light: Literal["low", "medium", "bright", "direct"]
    watering: Literal["low", "medium", "high"]
    difficulty: Literal["easy", "moderate", "hard"]
    indoor: bool


class PlantCreate(BaseModel):
    common_name: str = Field(min_length=1, max_length=120)
    scientific_name: str = Field(min_length=1, max_length=160)
    family: str | None = Field(default=None, max_length=80)
    description: str
    image_url: str | None = Field(default=None, max_length=512)
    light: Literal["low", "medium", "bright", "direct"] = "medium"
    watering: Literal["low", "medium", "high"] = "medium"
    difficulty: Literal["easy", "moderate", "hard"] = "easy"
    indoor: bool = True


# -- User Plants (Mon Jardin) ----------------------------------------------
class UserPlantCreate(BaseModel):
    plant_id: int
    nickname: str | None = Field(default=None, max_length=120)
    notes: str | None = None


class UserPlantOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    plant: PlantOut
    nickname: str | None
    notes: str | None
    added_at: datetime


# -- Forum ------------------------------------------------------------------
class ForumPostCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    body: str = Field(min_length=1)
    category: str = Field(default="general", max_length=60)


class ForumPostOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    title: str
    body: str
    category: str
    created_at: datetime


# -- Token ------------------------------------------------------------------
class TokenPair(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
