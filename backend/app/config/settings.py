from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Flashly"
    app_version: str = "1.0.0"
    environment: str = "development"
    debug: bool = True
    host: str = "0.0.0.0"
    port: int = 8000
    secret_key: str = Field(default="change-me-in-production")
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7
    database_url: str = "postgresql+asyncpg://flashly:flashly@localhost:5432/flashly"
    gemini_model: str = "gemini-3.5-flash"#"gemini-flash-latest"#"gemini-2.5-flash"
    redis_url: str = "redis://localhost:6379/0"
    gemini_api_key: str | None = None
    openai_api_key: str | None = None
    ollama_base_url: str = "http://localhost:11434"
    newsapi_key: str | None = None
    newsapi_base_url: str = "https://newsapi.org/v2"
    cors_allow_origins: List[str] = Field(default_factory=lambda: ["*"])
    trusted_hosts: List[str] = Field(default_factory=lambda: ["*"])
    news_fetch_interval_hours: int = 3
    model_config = SettingsConfigDict(
    env_file=".env",
    env_file_encoding="utf-8",
    case_sensitive=False,
)


settings = Settings()
