"""Vercel's build step: check the settings and bring the production database up to date.

Preview deployments never migrate, so a branch can't change the live database.
"""

import os
import sys

REQUIRED = ["DATABASE_URL", "SECRET_KEY"]


def main() -> None:
    if os.getenv("VERCEL_ENV") != "production":
        print("Not a production deployment: leaving the database alone.")
        return
    if missing := [name for name in REQUIRED if not os.getenv(name, "").strip()]:
        sys.exit(
            f"Missing in Vercel > Settings > Environment Variables: {', '.join(missing)}"
        )

    # Imported here because they read the settings checked above.
    from alembic import command
    from alembic.config import Config

    from config import BASE_DIR

    command.upgrade(Config(BASE_DIR / "alembic.ini"), "head")
    print("The database is up to date.")


if __name__ == "__main__":
    main()
