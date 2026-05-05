"""Configuration chargée depuis les variables d'environnement."""

from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Toutes les valeurs viennent de l'environnement (ou .env en dev local).
    Aucun default non-trivial : si une variable manque, l'app refuse de démarrer.
    """

    DATABASE_URL: str
    JWT_SECRET: str
    JWT_ACCESS_TTL_MIN: int = 15
    JWT_REFRESH_TTL_DAYS: int = 7
    FRONTEND_ORIGIN: str = "http://localhost:8080"
    ADMIN_EMAIL: str
    ADMIN_PASSWORD: str
    COOKIE_SECURE: int = 0  # 1 en production derrière HTTPS

    @field_validator("COOKIE_SECURE", mode="before")
    @classmethod
    def parse_cookie_secure(cls, v):
        """Accepte 0/1, true/false, yes/no en plus de l'entier."""
        if isinstance(v, bool):
            return 1 if v else 0
        if isinstance(v, int):
            return 1 if v else 0
        if isinstance(v, str):
            v = v.strip().lower()
            if v in ("1", "true", "yes", "on"):
                return 1
            if v in ("0", "false", "no", "off", ""):
                return 0
        raise ValueError(f"COOKIE_SECURE must be 0/1 or true/false, got {v!r}")

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()
