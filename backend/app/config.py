"""Configuration lue depuis les variables d'environnement (voir .env.example)."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg://greenbowl:greenbowl@db:5432/greenbowl"
    jwt_secret: str = "change-me"
    jwt_expire_minutes: int = 120
    open_hour: int = 11          # ouverture (heure locale)
    close_hour: int = 21         # fermeture (heure locale)
    min_lead_minutes: int = 20   # délai minimum avant le retrait
    timezone: str = "Africa/Tunis"
    admin_email: str = "admin@greenbowl.tn"
    admin_password: str = "Admin123!"


settings = Settings()
