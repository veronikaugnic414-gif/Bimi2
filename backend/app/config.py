import os
from urllib.parse import urlsplit
from dotenv import load_dotenv

load_dotenv()

class Settings:
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")

    def validate(self):
        if not self.SUPABASE_URL or not self.SUPABASE_KEY:
            raise ValueError("❌ Помилка: SUPABASE_URL або SUPABASE_KEY відсутні в .env файлі!")

settings = Settings()


DEFAULT_CORS_ORIGINS = (
    "https://bimi2.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
)

def cors_origins() -> list[str]:
    """Allow the production app and local tooling; opt in exact preview origins."""
    origins = list(DEFAULT_CORS_ORIGINS)
    for item in os.getenv("BIMI_CORS_ORIGINS", "").split(","):
        origin = item.strip().rstrip("/")
        if not origin:
            continue
        parsed = urlsplit(origin)
        if (parsed.scheme not in ("http", "https") or not parsed.netloc
                or parsed.path or parsed.query or parsed.fragment
                or parsed.username or parsed.password or "*" in origin):
            raise ValueError("BIMI_CORS_ORIGINS must contain exact HTTP(S) origins")
        if origin not in origins:
            origins.append(origin)
    return origins
