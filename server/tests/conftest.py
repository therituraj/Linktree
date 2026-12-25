"""Tests run on a real Postgres, in a schema created for the run and dropped after it.
Storage is an in-memory stand-in for S3."""

import os
import secrets
import tempfile

import psycopg
import pytest

url = os.getenv("TEST_DATABASE_URL", "").strip()
if not url:
    pytest.exit("Set TEST_DATABASE_URL to a Postgres database. See the README.", 2)

SCHEMA = f"test_{secrets.token_hex(6)}"

# Must be set before the app is imported. These win over anything in .env.
os.environ |= {
    # Nothing outside this schema is on the search path.
    "DATABASE_URL": f"{url}{'&' if '?' in url else '?'}options=-csearch_path%3D{SCHEMA}",
    "DATABASE_URL_UNPOOLED": "",
    "SECRET_KEY": "test-key",
    "CORS_ORIGINS": "http://localhost:5173/",
    "VERCEL": "",
    "CLIENT_DIST": tempfile.mkdtemp(prefix="linktree-tests-"),
    "AWS_ENDPOINT_URL_S3": "https://s3.us-east-1.amazonaws.com",  # intercepted by moto
    "AWS_REGION": "us-east-1",
    "AWS_ACCESS_KEY_ID": "test",
    "AWS_SECRET_ACCESS_KEY": "test",
    "STORAGE_BUCKET": "test-bucket",
}

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from moto import mock_aws  # noqa: E402
from sqlalchemy import text  # noqa: E402

import storage  # noqa: E402
from config import BASE_DIR  # noqa: E402
from database import Base, SessionLocal, engine  # noqa: E402
from main import app  # noqa: E402
from models import User  # noqa: E402
from routers import auth, public  # noqa: E402


@pytest.fixture(scope="session")
def alembic_config():
    config = Config(BASE_DIR / "alembic.ini")
    config.attributes["logging"] = False
    return config


@pytest.fixture(scope="session", autouse=True)
def schema(alembic_config):
    with psycopg.connect(url, autocommit=True) as admin:
        admin.execute(f"CREATE SCHEMA {SCHEMA}")
        try:
            command.upgrade(alembic_config, "head")
            yield
        finally:
            engine.dispose()
            admin.execute(f"DROP SCHEMA {SCHEMA} CASCADE")


@pytest.fixture(autouse=True)
def bucket():
    with mock_aws():
        storage.client.cache_clear()
        storage.client().create_bucket(Bucket="test-bucket")
        yield storage.client()
    storage.client.cache_clear()


@pytest.fixture(autouse=True)
def empty_tables(schema):
    with engine.begin() as connection:
        names = ", ".join(table.name for table in Base.metadata.sorted_tables)
        connection.execute(text(f"TRUNCATE {names} RESTART IDENTITY CASCADE"))


@pytest.fixture
def client():
    for limit in (auth.signin_limit, auth.signup_limit, public.report_limit):
        limit.hits.clear()
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def account(client):
    """Creates an account and returns its auth headers."""

    def create(username, admin=False):
        response = client.post(
            "/api/signup",
            json={
                "username": username,
                "email": f"{username}@example.com",
                "password": "correct-horse",
            },
        )
        assert response.status_code == 201, response.text
        if admin:
            with SessionLocal() as db:
                db.query(User).filter(User.username == username).one().role = "admin"
                db.commit()
        return {"Authorization": f"Bearer {response.json()['access_token']}"}

    return create
