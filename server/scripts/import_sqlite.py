"""Copy an old SQLite database, and its uploaded pictures, into Postgres and storage.

    uv run python -m scripts.import_sqlite app.db

Needs an up to date, empty Postgres database. The SQLite file is only read. Either
everything is copied or nothing is.
"""

import json
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import JSON, Boolean, DateTime, func, insert, select, text

import models  # noqa: F401  (registers the tables on Base)
import storage
from database import Base, engine, require_current_schema


def convert(column, value):
    """SQLite stores dates and JSON as text and booleans as numbers."""
    if value is None:
        return None
    if isinstance(column.type, JSON):
        return json.loads(value)
    if isinstance(column.type, Boolean):
        return bool(value)
    if isinstance(column.type, DateTime):
        return datetime.fromisoformat(value).replace(tzinfo=timezone.utc)
    return value


def copy_rows(source, target) -> dict[str, int]:
    source.row_factory = sqlite3.Row
    present = {r["name"] for r in source.execute("SELECT name FROM sqlite_master")}
    counts = {}
    for table in Base.metadata.sorted_tables:  # parents before children
        if table.name not in present:
            continue
        rows = []
        for row in source.execute(f"SELECT * FROM {table.name}"):
            known = [c for c in table.columns if c.name in row.keys()]
            rows.append({c.name: convert(c, row[c.name]) for c in known})
        if rows:
            target.execute(insert(table), rows)
            # Ids were copied, so new ones must start after the highest.
            target.execute(
                text(
                    f"SELECT setval(pg_get_serial_sequence('{table.name}', 'id'),"
                    f" (SELECT max(id) FROM {table.name}))"
                )
            )
        counts[table.name] = len(rows)
    return counts


def copy_pictures(source, folder: Path) -> int:
    names = [
        row["avatar_url"].removeprefix(storage.PREFIX)
        for row in source.execute("SELECT avatar_url FROM users")
        if (row["avatar_url"] or "").startswith(storage.PREFIX)
    ]
    files = [folder / name for name in names if (folder / name).is_file()]
    if files and storage.missing_settings():
        sys.exit("Some accounts have pictures. Set up storage in server/.env first.")
    for file in files:
        storage.put(file.name, file.read_bytes())
    return len(files)


def main() -> None:
    if len(sys.argv) != 2 or not Path(sys.argv[1]).is_file():
        sys.exit("Usage: uv run python -m scripts.import_sqlite app.db")
    path = Path(sys.argv[1]).resolve()

    try:
        require_current_schema()
    except RuntimeError as error:
        sys.exit(str(error))

    source = sqlite3.connect(f"{path.as_uri()}?mode=ro", uri=True)
    with engine.begin() as target:
        if target.scalar(select(func.count()).select_from(models.User)):
            sys.exit("The Postgres database already has accounts. Nothing was copied.")
        counts = copy_rows(source, target)
        pictures = copy_pictures(source, path.parent / "uploads")

    for table, count in counts.items():
        print(f"{table}: {count}")
    print(f"pictures: {pictures}")


if __name__ == "__main__":
    main()
