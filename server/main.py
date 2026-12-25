from contextlib import asynccontextmanager
from html import escape

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from sqlalchemy.exc import DataError
from sqlalchemy.orm import Session

from config import CLIENT_DIST, CORS_ORIGINS, ON_VERCEL
from database import get_db, require_current_schema
from routers import account, admin, auth, content, public
from services import find_by_username


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # On Vercel the build migrates (vercel_build.py). Checking here too would take down the
    # previous version while the next one deploys, and break rolling back.
    if not ON_VERCEL:
        require_current_schema()
    yield


app = FastAPI(title="Linktree API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
    max_age=86400,
)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.exception_handler(RequestValidationError)
async def readable_validation_errors(_request: Request, error: RequestValidationError):
    """Return one sentence the UI can show, plus the messages by field."""
    fields = {}
    for item in error.errors():
        name = next((str(p) for p in reversed(item["loc"]) if isinstance(p, str)), "body")
        fields.setdefault(name, item["msg"].removeprefix("Value error, "))
    name, message = next(iter(fields.items()))
    if not message.endswith("."):
        message = f"{name.replace('_', ' ').capitalize()}: {message[0].lower()}{message[1:]}."
    return JSONResponse({"detail": message, "fields": fields}, status_code=422)


@app.exception_handler(DataError)
async def unstorable_value(_request: Request, _error: DataError):
    """Postgres refuses NUL characters in text and ids beyond the integer range."""
    return JSONResponse({"detail": "That contains a value that can't be stored."}, 400)


for module in (auth, account, content, public, admin):
    app.include_router(module.router)

@app.get("/api/health")
def health():
    return {"status": "ok"}


# --- Built client (production). In development Vite serves the client instead. ---


def page_head(db: Session, path: str) -> str:
    """Title and description for link previews, which don't run JavaScript."""
    user = find_by_username(db, path) if path and "/" not in path else None
    if user is None or user.is_suspended or not user.is_published:
        return ""
    title = escape(user.display_name or f"@{user.username}")
    description = escape(user.bio or f"Links and notes from @{user.username}")
    return (
        f"<title>{title}</title>"
        f'<meta name="description" content="{description}">'
        f'<meta property="og:title" content="{title}">'
        f'<meta property="og:description" content="{description}">'
    )


@app.get("/{path:path}", include_in_schema=False)
def client(path: str, db: Session = Depends(get_db)):
    index = CLIENT_DIST / "index.html"
    if path.startswith("api/"):
        raise HTTPException(404, "Not found.")
    if not index.is_file():
        if not ON_VERCEL:
            raise HTTPException(404, "Not found.")
        # There the client is hosted separately, and only link previews come here.
        head = page_head(db, path) or "<title>Linktree: links and notes on one page</title>"
        return HTMLResponse(f'<!doctype html><html lang="en"><head>{head}</head></html>')

    file = (CLIENT_DIST / path).resolve()
    if path and file.is_file() and file.is_relative_to(CLIENT_DIST.resolve()):
        return FileResponse(file)

    html = index.read_text()
    head = page_head(db, path)
    if head:
        before, _, rest = html.partition("<title>")
        html = before + head + rest.partition("</title>")[2]
    return HTMLResponse(html, headers={"Cache-Control": "no-cache"})
