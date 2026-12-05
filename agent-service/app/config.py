from __future__ import annotations

import os
from functools import lru_cache
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Auth & CORS
    agent_service_secret: str = os.getenv("AGENT_SERVICE_SECRET", "dev-agent-secret")
    allowed_origin: str = os.getenv("ALLOWED_ORIGIN", "http://localhost:3000")

    # Database (Neon PostgreSQL)
    database_url: str = os.getenv("DATABASE_URL", "")
    database_direct_url: str = os.getenv("DATABASE_DIRECT_URL", "")

    # LLM (DeepSeek / OpenAI-compatible)
    deepseek_api_key: str = os.getenv("DEEPSEEK_API_KEY", "")
    deepseek_base_url: str = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
    llm_model: str = os.getenv("LLM_MODEL", "deepseek-chat")

    # Langfuse (Optional)
    langfuse_public_key: str = os.getenv("LANGFUSE_PUBLIC_KEY", "")
    langfuse_secret_key: str = os.getenv("LANGFUSE_SECRET_KEY", "")
    langfuse_base_url: str = os.getenv("LANGFUSE_BASE_URL", "https://cloud.langfuse.com")

    def get_checkpointer_db_url(self) -> str:
        """
        Return a direct (non-pgbouncer) PostgreSQL connection string for
        langgraph-checkpoint-postgres / psycopg3 prepared statements.
        """
        raw_url = self.database_direct_url or self.database_url
        if not raw_url:
            return ""

        parsed = urlparse(raw_url)
        # Neon pooler hostnames contain '-pooler.'; strip it if no explicit direct URL was given
        hostname = parsed.hostname or ""
        if "-pooler." in hostname and not self.database_direct_url:
            netloc = parsed.netloc.replace("-pooler.", ".")
            parsed = parsed._replace(netloc=netloc)

        # Remove pgbouncer=true query param if present
        query = parse_qs(parsed.query)
        query.pop("pgbouncer", None)
        new_query = urlencode(query, doseq=True)
        return urlunparse(parsed._replace(query=new_query))


@lru_cache
def get_settings() -> Settings:
    return Settings()
