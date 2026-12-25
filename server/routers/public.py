"""Everything a visitor can reach without an account."""

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from database import get_db
from dependencies import RateLimit, get_current_user_optional
from models import Collection, Link, Note, Report, User
from schemas import ReportCreate, Visit, is_safe_url
from services import find_by_username, record_event, visible_links

router = APIRouter(prefix="/api", tags=["public"])

report_limit = RateLimit(limit=5, seconds=3600)


def public_user(db: Session, username: str, viewer: User | None = None) -> User:
    owner = find_by_username(db, username)
    is_owner = owner is not None and viewer is not None and viewer.id == owner.id
    if owner is None or owner.is_suspended or not (owner.is_published or is_owner):
        raise HTTPException(404, "There's no page at this address.")
    return owner


@router.get("/profile/{username}")
def get_profile(
    username: str,
    db: Session = Depends(get_db),
    viewer: User | None = Depends(get_current_user_optional),
):
    """What visitors see. The owner gets the same content, plus is_owner."""
    owner = public_user(db, username, viewer)
    links = (
        visible_links(db)
        .filter(Link.user_id == owner.id)
        .order_by(Link.position, Link.id)
        .all()
    )
    notes = (
        db.query(Note)
        .filter(Note.user_id == owner.id, Note.is_public.is_(True))
        .order_by(Note.is_pinned.desc(), Note.updated_at.desc().nulls_last(), Note.id.desc())
        .all()
    )
    used = {item.collection_id for item in [*links, *notes]}
    collections = (
        db.query(Collection)
        .filter(Collection.user_id == owner.id, Collection.id.in_(used - {None}))
        .order_by(Collection.position, Collection.id)
        .all()
    )
    return {
        "username": owner.username,
        "display_name": owner.display_name,
        "bio": owner.bio,
        "avatar_url": owner.avatar_url,
        "socials": owner.socials,
        "theme": owner.theme,
        "is_owner": viewer is not None and viewer.id == owner.id,
        "is_published": owner.is_published,
        "collections": [{"id": c.id, "name": c.name} for c in collections],
        "links": [
            {
                "id": link.id,
                "title": link.title,
                "url": link.url,
                "description": link.description,
                "is_featured": link.is_featured,
                "collection_id": link.collection_id,
            }
            for link in links
            # Rows saved before URLs were validated may not be usable.
            if is_safe_url(link.url)
        ],
        "notes": [
            {
                "id": note.id,
                "title": note.title,
                "content": note.content,
                "is_pinned": note.is_pinned,
                "collection_id": note.collection_id,
                "updated_at": note.updated_at,
            }
            for note in notes
        ],
    }


@router.post("/profile/{username}/view")
def record_view(
    username: str,
    visit: Visit,
    request: Request,
    db: Session = Depends(get_db),
    viewer: User | None = Depends(get_current_user_optional),
):
    owner = public_user(db, username, viewer)
    if viewer and viewer.id == owner.id:
        return {"counted": False}
    return {
        "counted": record_event(db, request, owner, "view", visit.referrer, visit.ref)
    }


@router.post("/links/{link_id}/click")
def record_click(
    link_id: int,
    visit: Visit,
    request: Request,
    db: Session = Depends(get_db),
    viewer: User | None = Depends(get_current_user_optional),
):
    link = visible_links(db).filter(Link.id == link_id).first()
    if link is None:
        raise HTTPException(404, "Link not found.")
    owner = public_user(db, link.user.username, viewer)
    if viewer and viewer.id == owner.id:
        return {"counted": False}
    return {
        "counted": record_event(
            db, request, owner, "click", visit.referrer, visit.ref, link
        )
    }


@router.post(
    "/profile/{username}/report", status_code=201, dependencies=[Depends(report_limit)]
)
def report_profile(username: str, data: ReportCreate, db: Session = Depends(get_db)):
    owner = public_user(db, username)
    db.add(Report(user_id=owner.id, reason=data.reason, details=data.details))
    db.commit()
    return {"message": "Report received."}
