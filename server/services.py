"""Queries and rules shared by more than one router."""

import hashlib
import re
from datetime import datetime, timedelta
from urllib.parse import urlsplit

from fastapi import HTTPException, Request
from sqlalchemy import distinct, func, literal_column, or_
from sqlalchemy.orm import Session

import storage
from config import SECRET_KEY
from models import Collection, Event, Link, User, utcnow

BOTS = re.compile(r"bot|crawl|spider|slurp|preview|facebookexternalhit", re.I)


def find_by_username(db: Session, username: str) -> User | None:
    return db.query(User).filter(func.lower(User.username) == username.lower()).first()


def find_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(func.lower(User.email) == email.lower()).first()


def owned(db: Session, model, item_id: int, user: User):
    """Fetch a row by id, treating other people's rows as missing."""
    item = db.get(model, item_id)
    if item is None or item.user_id != user.id:
        raise HTTPException(404, f"{model.__name__} not found.")
    return item


def check_collection(db: Session, collection_id: int | None, user: User) -> None:
    if collection_id is not None:
        owned(db, Collection, collection_id, user)


def apply_order(db: Session, model, user: User, order: list[int]) -> None:
    items = {i.id: i for i in db.query(model).filter(model.user_id == user.id)}
    if set(order) != set(items) or len(order) != len(items):
        raise HTTPException(409, "The list changed somewhere else. Reload and try again.")
    for position, item_id in enumerate(order):
        items[item_id].position = position
    db.commit()


def next_position(db: Session, model, user: User) -> int:
    highest = db.query(func.max(model.position)).filter(model.user_id == user.id).scalar()
    return 0 if highest is None else highest + 1


def visible_links(db: Session):
    now = utcnow()
    return db.query(Link).filter(
        Link.is_public.is_(True),
        Link.is_blocked.is_(False),
        or_(Link.starts_at.is_(None), Link.starts_at <= now),
        or_(Link.ends_at.is_(None), Link.ends_at > now),
    )


def click_counts(db: Session, link_ids: list[int]) -> dict[int, int]:
    if not link_ids:
        return {}
    return dict(
        db.query(Event.link_id, func.count())
        .filter(Event.kind == "click", Event.link_id.in_(link_ids))
        .group_by(Event.link_id)
        .all()
    )


def delete_user(db: Session, user: User) -> None:
    avatar_url = user.avatar_url
    db.delete(user)
    db.commit()
    storage.delete(avatar_url)


# --- Traffic ---


def _source(referrer: str, ref: str, own_host: str) -> str:
    if ref:
        return "QR code" if ref.lower() == "qr" else ref
    try:
        host = (urlsplit(referrer).hostname or "").removeprefix("www.")
    except ValueError:
        host = ""
    return host[:80] if host and host != own_host else "Direct"


def _device(user_agent: str) -> str:
    if re.search(r"ipad|tablet", user_agent, re.I):
        return "Tablet"
    if re.search(r"mobi|iphone|android", user_agent, re.I):
        return "Mobile"
    return "Desktop"


def record_event(
    db: Session,
    request: Request,
    owner: User,
    kind: str,
    referrer: str = "",
    ref: str = "",
    link: Link | None = None,
) -> bool:
    agent = request.headers.get("user-agent", "")
    if BOTS.search(agent):
        return False

    now = utcnow()
    address = request.client.host if request.client else ""
    visitor = hashlib.sha256(
        f"{SECRET_KEY}|{now.date()}|{owner.id}|{address}|{agent}".encode()
    ).hexdigest()[:24]

    # A double click or an instant reload is one event.
    repeated = (
        db.query(Event.id)
        .filter(
            Event.user_id == owner.id,
            Event.kind == kind,
            Event.link_id == (link.id if link else None),
            Event.visitor == visitor,
            Event.created_at > now - timedelta(seconds=5),
        )
        .first()
    )
    if repeated:
        return False

    own_host = (request.url.hostname or "").removeprefix("www.")
    db.add(
        Event(
            kind=kind,
            user_id=owner.id,
            link_id=link.id if link else None,
            source=_source(referrer, ref, own_host),
            device=_device(agent),
            visitor=visitor,
            created_at=now,
        )
    )
    db.commit()
    return True


def _totals(db: Session, scope: list, start: datetime, end: datetime) -> dict:
    period = [*scope, Event.created_at >= start, Event.created_at < end]

    def count(what, kind):
        return db.query(func.count(what)).filter(*period, Event.kind == kind).scalar()

    visitors = count(distinct(Event.visitor), "view")
    clickers = count(distinct(Event.visitor), "click")
    return {
        "views": count(Event.id, "view"),
        "clicks": count(Event.id, "click"),
        "visitors": visitors,
        # Share of visitors who opened at least one link.
        "click_rate": min(100.0, round(100 * clickers / visitors, 1)) if visitors else 0.0,
    }


def analytics(db: Session, days: int, user_id: int | None = None) -> dict:
    """Traffic for one page, or for the whole site when user_id is None.
    Days are UTC and the current day is included."""
    now = utcnow()
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    start = today - timedelta(days=days - 1)
    scope = [Event.user_id == user_id] if user_id is not None else []
    period = [*scope, Event.created_at >= start]

    # "timestamptz AT TIME ZONE 'UTC'", so buckets don't depend on the session's zone.
    utc_day = func.date(func.timezone(literal_column("'UTC'"), Event.created_at))
    per_day = {
        (day.isoformat(), kind): total
        for day, kind, total in db.query(utc_day, Event.kind, func.count())
        .filter(*period)
        .group_by(utc_day, Event.kind)
    }
    series = []
    for offset in range(days):
        day = (start + timedelta(days=offset)).date().isoformat()
        series.append(
            {
                "date": day,
                "views": per_day.get((day, "view"), 0),
                "clicks": per_day.get((day, "click"), 0),
            }
        )

    def breakdown(column):
        rows = (
            db.query(column, func.count())
            .filter(*period, Event.kind == "view")
            .group_by(column)
            .order_by(func.count().desc())
            .limit(8)
        )
        return [{"label": label, "value": value} for label, value in rows]

    top_links = (
        db.query(Link.id, Link.title, Link.url, func.count(Event.id))
        .join(Event, Event.link_id == Link.id)
        .filter(*period, Event.kind == "click")
        .group_by(Link.id)
        .order_by(func.count(Event.id).desc())
        .limit(8)
    )

    return {
        "days": days,
        "totals": _totals(db, scope, start, now + timedelta(seconds=1)),
        "previous": _totals(db, scope, start - timedelta(days=days), start),
        "series": series,
        "top_links": [
            {"id": i, "title": title, "url": url, "clicks": clicks}
            for i, title, url, clicks in top_links
        ],
        "sources": breakdown(Event.source),
        "devices": breakdown(Event.device),
    }
