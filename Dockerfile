# The whole app in one image: the API, which also serves the built client.
# Build from the repository root: docker build -t linktree .

FROM node:24-slim AS client
WORKDIR /app/client
COPY client/package.json client/package-lock.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM python:3.13-slim AS server
COPY --from=ghcr.io/astral-sh/uv:0.9 /uv /bin/uv
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PYTHON_DOWNLOADS=never
WORKDIR /app/server
COPY server/pyproject.toml server/uv.lock ./
RUN uv sync --locked --no-dev --no-install-project

FROM python:3.13-slim
RUN useradd --system --no-create-home app
WORKDIR /app/server
COPY --from=server /app/server/.venv ./.venv
COPY server/ ./
COPY --from=client /app/client/dist /app/client/dist

# FORWARDED_ALLOW_IPS: believe X-Forwarded-For only from a proxy on a private network, so
# visitors keep their own address for rate limits and analytics and can't fake it.
ENV PATH="/app/server/.venv/bin:$PATH" \
    PYTHONUNBUFFERED=1 \
    PORT=8000 \
    FORWARDED_ALLOW_IPS="127.0.0.1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,100.64.0.0/10"

USER app
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s \
    CMD ["python", "-c", "import os, urllib.request as r; r.urlopen(f\"http://127.0.0.1:{os.environ['PORT']}/api/health\", timeout=4)"]
CMD ["sh", "docker-start.sh"]
