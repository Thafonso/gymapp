"""Configuracao da aplicacao, lida de variaveis de ambiente."""

from functools import lru_cache
from typing import Literal

from pydantic import Field, PostgresDsn
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "AesthOfGods API"
    environment: Literal["development", "production", "test"] = "development"
    debug: bool = False

    database_url: PostgresDsn = Field(
        default=PostgresDsn("postgresql+psycopg://aesthofgods:aesthofgods@localhost:5433/aesthofgods"),
        description="DSN do PostgreSQL.",
    )

    # Chave usada para cifrar tokens de terceiros em repouso (Polar, Fase 5).
    # Nunca versionar: definir via ambiente.
    secret_key: str = Field(default="change-me-in-env", min_length=8)

    # Origens permitidas para o app Expo em desenvolvimento.
    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:8081", "http://localhost:19006"])

    @property
    def is_development(self) -> bool:
        return self.environment == "development"


@lru_cache
def get_settings() -> Settings:
    return Settings()
