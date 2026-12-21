from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    DATABASE_URL: str = "mysql+pymysql://rakshak:rakshak_dev@localhost:3306/rakshak"
    REDIS_URL: str = "redis://localhost:6379/0"
    AI_SERVICE_URL: str = "http://localhost:8001"
    JWT_SECRET: str = "change-me-to-a-long-random-dev-secret"
    OSRM_URL: str = "https://router.project-osrm.org"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
