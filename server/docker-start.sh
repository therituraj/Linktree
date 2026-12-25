#!/bin/sh
# Starts the container: bring the database up to date, then run the API.
set -e

if [ -z "$SECRET_KEY" ]; then
    echo "SECRET_KEY is missing. Without it everyone is signed out on each deploy." >&2
    echo "Create one: python3 -c \"import secrets; print(secrets.token_urlsafe(48))\"" >&2
    exit 1
fi

alembic upgrade head
# One worker: rate limits are kept in memory.
exec fastapi run --port "$PORT"
