from functools import lru_cache
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Compose passes unset variables as empty strings; treat those as unset.
    model_config = SettingsConfigDict(
        env_file=("../.env", ".env"), env_ignore_empty=True, extra="ignore"
    )

    database_url: str = "postgresql+psycopg://content:content@localhost:5433/content"

    # `auto`: Anthropic if its key is set, else OpenAI, else the offline fake.
    ai_provider: Literal["auto", "anthropic", "openai", "fake"] = "auto"
    anthropic_api_key: SecretStr | None = None
    openai_api_key: SecretStr | None = None
    anthropic_model: str = "claude-opus-5-5"
    openai_model: str = "gpt-6.2-sol"


@lru_cache
def get_settings() -> Settings:
    return Settings()
