from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy import MetaData, create_engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import declarative_base, sessionmaker

from config import BASE_DIR, DATABASE_URL

engine = create_engine(
    DATABASE_URL,
    # Neon suspends an idle database and drops its connections. Test each one before use.
    pool_pre_ping=True,
    pool_recycle=300,
    connect_args={
        # Neon's pooler hands every transaction a different server connection, so
        # statements prepared on one may be missing from the next.
        "prepare_threshold": None,
        "connect_timeout": 15,
    },
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Predictable constraint names let later migrations refer to them.
Base = declarative_base(
    metadata=MetaData(
        naming_convention={
            "ix": "ix_%(column_0_label)s",
            "uq": "uq_%(table_name)s_%(column_0_name)s",
            "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
            "pk": "pk_%(table_name)s",
        }
    )
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def require_current_schema() -> None:
    """Stop with instructions, rather than fail on the first query."""
    script = ScriptDirectory.from_config(Config(BASE_DIR / "alembic.ini"))
    try:
        with engine.connect() as connection:
            current = MigrationContext.configure(connection).get_current_revision()
    except OperationalError as error:
        raise RuntimeError(
            f"Can't connect to the database. Check DATABASE_URL in server/.env.\n{error.orig}"
        ) from None
    if current != script.get_current_head():
        raise RuntimeError("The database is out of date. Run: uv run alembic upgrade head")
