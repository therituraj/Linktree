import re
from datetime import datetime, timezone
from typing import Annotated, Literal
from urllib.parse import urlsplit

from pydantic import (
    AfterValidator,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
    model_validator,
)

# Every path the client or server uses at the top level.
RESERVED_USERNAMES = {
    "about", "admin", "analytics", "api", "appearance", "assets", "collections",
    "dashboard", "docs", "help", "links", "login", "logout", "notes", "openapi",
    "privacy", "profile", "redoc", "settings", "signin", "signup", "support", "terms",
}


def check_username(value: str) -> str:
    value = value.strip().lower()
    if not re.fullmatch(r"[a-z0-9_-]{3,30}", value):
        raise ValueError(
            "Use 3 to 30 characters: letters, numbers, hyphens and underscores."
        )
    if value in RESERVED_USERNAMES:
        raise ValueError("That username is reserved.")
    return value


def check_url(value: str) -> str:
    """Accept web, mail and phone links only. Anything else (javascript:, data:) could
    run code in a visitor's browser."""
    value = value.strip()
    if re.match(r"(?i)(mailto|tel):[^\s]+$", value):
        return value
    if not re.match(r"(?i)[a-z][a-z0-9+.-]*://", value):
        value = f"https://{value}"
    message = "Enter a full web address, such as https://example.com."
    try:
        parts = urlsplit(value)
        host = parts.hostname or ""
        _ = parts.port
    except ValueError:
        raise ValueError(message) from None
    if (
        parts.scheme.lower() not in ("http", "https")
        or re.search(r"[\s\"<>\\]", value)
        or not (re.fullmatch(r"[^.]+(\.[^.]+)+", host) or host == "localhost")
    ):
        raise ValueError(message)
    return value


def is_safe_url(value: str) -> bool:
    try:
        return check_url(value) == value
    except ValueError:
        return False


def blank_to_none(value):
    if isinstance(value, str) and not value.strip():
        return None
    return value


def to_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def text(max_length: int):
    return Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=max_length)
    ]


def optional_text(max_length: int):
    return Annotated[text(max_length) | None, BeforeValidator(blank_to_none)]


Username = Annotated[str, AfterValidator(check_username)]
Url = Annotated[str, Field(max_length=2000), AfterValidator(check_url)]
Password = Annotated[str, Field(min_length=8, max_length=128)]
Email = Annotated[EmailStr, AfterValidator(str.lower)]
When = Annotated[datetime, AfterValidator(to_utc)]
HexColor = Annotated[str, Field(pattern=r"^#[0-9a-fA-F]{6}$")]


# --- Auth and account ---


class SignUpRequest(BaseModel):
    email: Email
    password: Password
    username: Username


class SignInRequest(BaseModel):
    email: Email
    password: str = Field(max_length=128)


class PasswordChange(BaseModel):
    current_password: str = Field(max_length=128)
    new_password: Password


class AccountDelete(BaseModel):
    password: str = Field(max_length=128)


class SocialLink(BaseModel):
    platform: str = Field(pattern=r"^[a-z]{1,20}$")
    url: Url


class ProfileUpdate(BaseModel):
    username: Username | None = None
    display_name: optional_text(60) = None
    bio: optional_text(200) = None
    socials: list[SocialLink] | None = Field(default=None, max_length=10)
    is_published: bool | None = None


class Theme(BaseModel):
    # "void" is the original default and is still stored on older profiles.
    background: Literal["void", "gradient", "solid"] = "solid"
    backgroundColor: HexColor | None = None
    gradientFrom: HexColor | None = None
    gradientTo: HexColor | None = None
    textColor: HexColor | None = None
    accent: HexColor = "#1c5a43"
    buttonStyle: Literal["glass", "solid", "outline", "shadow"] = "solid"
    buttonRadius: Literal["sharp", "rounded", "pill"] = "rounded"
    font: Literal["display", "sans", "serif", "mono", "round"] = "sans"
    layout: Literal["center", "left"] = "center"


class ThemeUpdate(BaseModel):
    theme: Theme


# --- Links, notes, collections ---


class LinkBase(BaseModel):
    @model_validator(mode="after")
    def check_schedule(self):
        if self.starts_at and self.ends_at and self.ends_at <= self.starts_at:
            raise ValueError("The end time must be after the start time.")
        return self


class LinkCreate(LinkBase):
    title: text(120)
    url: Url
    description: optional_text(200) = None
    is_public: bool = True
    is_featured: bool = False
    collection_id: int | None = None
    starts_at: When | None = None
    ends_at: When | None = None


class LinkUpdate(LinkBase):
    title: text(120) = None
    url: Url = None
    description: optional_text(200) = None
    is_public: bool = None
    is_featured: bool = None
    collection_id: int | None = None
    starts_at: When | None = None
    ends_at: When | None = None


class NoteCreate(BaseModel):
    title: text(120)
    content: text(10_000)
    is_public: bool = False
    is_pinned: bool = False
    collection_id: int | None = None


class NoteUpdate(BaseModel):
    title: text(120) = None
    content: text(10_000) = None
    is_public: bool = None
    is_pinned: bool = None
    collection_id: int | None = None


class CollectionInput(BaseModel):
    name: text(60)


class Reorder(BaseModel):
    order: list[int] = Field(max_length=2000)


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class CollectionOut(ORMModel):
    id: int
    name: str
    position: int


class LinkOut(ORMModel):
    id: int
    title: str
    url: str
    description: str | None
    is_public: bool
    is_featured: bool
    is_blocked: bool
    position: int
    collection_id: int | None
    starts_at: datetime | None
    ends_at: datetime | None
    created_at: datetime | None
    clicks: int = 0


class NoteOut(ORMModel):
    id: int
    title: str
    content: str
    is_public: bool
    is_pinned: bool
    collection_id: int | None
    created_at: datetime | None
    updated_at: datetime | None


class MeOut(ORMModel):
    id: int
    username: str
    email: str
    display_name: str | None
    bio: str | None
    avatar_url: str | None
    socials: list[dict]
    theme: dict
    is_published: bool
    role: str
    created_at: datetime | None


# --- Public page ---


class Visit(BaseModel):
    referrer: str = Field(default="", max_length=2000)
    ref: str = Field(default="", max_length=40)


class ReportCreate(BaseModel):
    reason: Literal["spam", "scam", "impersonation", "harmful", "other"]
    details: optional_text(500) = None


# --- Admin ---


class AdminUserUpdate(BaseModel):
    role: Literal["user", "admin"] | None = None
    is_suspended: bool | None = None


class AdminLinkUpdate(BaseModel):
    is_blocked: bool


class ReportUpdate(BaseModel):
    status: Literal["open", "resolved", "dismissed"]
