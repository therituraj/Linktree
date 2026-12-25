"""Settings, read from the environment (or server/.env)."""

import os
import secrets
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

ON_VERCEL = bool(os.getenv("VERCEL"))


def setting(name: str, default: str = "") -> str:
    """An empty value in .env counts as not set."""
    return os.getenv(name, "").strip() or default


def _secret_key() -> str:
    """Use SECRET_KEY if set, otherwise create one and keep it in .secret_key."""
    if key := setting("SECRET_KEY"):
        return key
    if ON_VERCEL:
        # Its disk is read-only, and each instance would sign with a different key.
        raise SystemExit("SECRET_KEY is missing. Add it to the environment variables in Vercel.")
    path = BASE_DIR / ".secret_key"
    if not path.exists():
        path.touch(mode=0o600)
        path.write_text(secrets.token_urlsafe(48))
    return path.read_text().strip()


def _postgres_url(name: str) -> str:
    """Neon hands out postgresql:// URLs. SQLAlchemy also needs the driver's name."""
    url = setting(name)
    for prefix in ("postgresql://", "postgres://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url.removeprefix(prefix)
    return url


SECRET_KEY = _secret_key()

DATABASE_URL = _postgres_url("DATABASE_URL")
if not DATABASE_URL.startswith("postgresql+psycopg://"):
    raise SystemExit(
        "DATABASE_URL is missing or isn't a Postgres address. "
        "Add your Neon connection string to server/.env."
    )
# Migrations need a direct connection, because Neon's pooler doesn't keep session state.
MIGRATION_URL = _postgres_url("DATABASE_URL_UNPOOLED") or DATABASE_URL

S3_ENDPOINT = setting("AWS_ENDPOINT_URL_S3")
S3_REGION = setting("AWS_REGION")
S3_ACCESS_KEY = setting("AWS_ACCESS_KEY_ID")
S3_SECRET_KEY = setting("AWS_SECRET_ACCESS_KEY")
S3_BUCKET = setting("STORAGE_BUCKET", "linktree")

CLIENT_DIST = Path(setting("CLIENT_DIST", str(BASE_DIR.parent / "client" / "dist")))
SESSION_DAYS = int(setting("SESSION_DAYS", "7"))
# Browsers send an origin without a trailing slash, so one here would never match.
CORS_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in setting("CORS_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]

MAX_AVATAR_BYTES = 2 * 1024 * 1024
