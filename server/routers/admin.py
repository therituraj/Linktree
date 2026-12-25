"""Admin tools. Private notes and private links are never exposed here."""

import secrets
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from auth import hash_password
from database import get_db
from dependencies import require_admin
from models import AdminAction, Event, Link, Note, Report, User, utcnow
from schemas import AdminLinkUpdate, AdminUserUpdate, ReportUpdate
from services import analytics, click_counts, delete_user

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])

PAGE_SIZE = 20


def log(db: Session, admin: User, action: str, target: str) -> None:
    db.add(AdminAction(admin_name=admin.username, action=action, target=target))


def paged(query, page: int):
    total = query.order_by(None).count()
    items = query.offset((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).all()
    return items, {"total": total, "page": page, "page_size": PAGE_SIZE}


def matches(columns, q: str):
    return or_(*(column.icontains(q.strip(), autoescape=True) for column in columns))


def get_user(db: Session, user_id: int) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(404, "User not found.")
    return user


def not_self(admin: User, user: User) -> None:
    # Also guarantees that at least one working admin always remains.
    if admin.id == user.id:
        raise HTTPException(409, "You can't do this to your own account.")


def summarize(db: Session, users: list[User]) -> list[dict]:
    ids = [user.id for user in users]

    def counts(column, *filters):
        return dict(
            db.query(column, func.count())
            .filter(column.in_(ids), *filters)
            .group_by(column)
            .all()
        )

    links, notes = counts(Link.user_id), counts(Note.user_id)
    views = counts(Event.user_id, Event.kind == "view")
    return [
        {
            "id": user.id,
            "username": user.username,
            "display_name": user.display_name,
            "email": user.email,
            "avatar_url": user.avatar_url,
            "role": user.role,
            "is_suspended": user.is_suspended,
            "is_published": user.is_published,
            "created_at": user.created_at,
            "last_login_at": user.last_login_at,
            "links": links.get(user.id, 0),
            "notes": notes.get(user.id, 0),
            "views": views.get(user.id, 0),
        }
        for user in users
    ]


@router.get("/overview")
def overview(days: int = Query(30, ge=7, le=90), db: Session = Depends(get_db)):
    since = utcnow() - timedelta(days=days)
    recent = db.query(User).order_by(User.id.desc()).limit(5).all()
    return {
        "users": db.query(User).count(),
        "new_users": db.query(User).filter(User.created_at >= since).count(),
        "suspended": db.query(User).filter(User.is_suspended.is_(True)).count(),
        "links": db.query(Link).count(),
        "notes": db.query(Note).count(),
        "open_reports": db.query(Report).filter(Report.status == "open").count(),
        "traffic": analytics(db, days),
        "recent_users": summarize(db, recent),
    }


@router.get("/users")
def list_users(
    q: str = "",
    status: str = Query("all", pattern="^(all|active|suspended|admin)$"),
    page: int = Query(1, ge=1),
    db: Session = Depends(get_db),
):
    query = db.query(User)
    if q.strip():
        query = query.filter(matches([User.username, User.email, User.display_name], q))
    if status == "admin":
        query = query.filter(User.role == "admin")
    elif status != "all":
        query = query.filter(User.is_suspended.is_(status == "suspended"))
    users, meta = paged(query.order_by(User.id.desc()), page)
    return {"items": summarize(db, users), **meta}


@router.get("/users/{user_id}")
def user_detail(user_id: int, db: Session = Depends(get_db)):
    user = get_user(db, user_id)
    links = (
        db.query(Link)
        .filter(Link.user_id == user.id, Link.is_public.is_(True))
        .order_by(Link.position, Link.id)
        .all()
    )
    return {
        **summarize(db, [user])[0],
        "bio": user.bio,
        "public_links": [
            {"id": x.id, "title": x.title, "url": x.url, "is_blocked": x.is_blocked}
            for x in links
        ],
    }


@router.patch("/users/{user_id}")
def update_user(
    user_id: int,
    data: AdminUserUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = get_user(db, user_id)
    not_self(admin, user)
    if data.is_suspended is not None and data.is_suspended != user.is_suspended:
        user.is_suspended = data.is_suspended
        if data.is_suspended:
            user.token_version += 1
        log(db, admin, "Suspended" if data.is_suspended else "Reactivated", f"@{user.username}")
    if data.role is not None and data.role != user.role:
        user.role = data.role
        log(
            db,
            admin,
            "Made admin" if data.role == "admin" else "Removed admin role from",
            f"@{user.username}",
        )
    db.commit()
    return summarize(db, [user])[0]


@router.post("/users/{user_id}/reset-password")
def reset_password(
    user_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Returns a temporary password once. It is only ever stored hashed."""
    user = get_user(db, user_id)
    not_self(admin, user)
    temporary = secrets.token_urlsafe(9)
    user.password_hash = hash_password(temporary)
    user.token_version += 1
    log(db, admin, "Reset the password of", f"@{user.username}")
    db.commit()
    return {"temporary_password": temporary}


@router.delete("/users/{user_id}", status_code=204)
def remove_user(
    user_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = get_user(db, user_id)
    not_self(admin, user)
    log(db, admin, "Deleted", f"@{user.username}")
    delete_user(db, user)


@router.get("/links")
def list_links(
    q: str = "",
    status: str = Query("all", pattern="^(all|live|blocked)$"),
    page: int = Query(1, ge=1),
    db: Session = Depends(get_db),
):
    query = db.query(Link).join(User).filter(Link.is_public.is_(True))
    if q.strip():
        query = query.filter(matches([Link.title, Link.url, User.username], q))
    if status != "all":
        query = query.filter(Link.is_blocked.is_(status == "blocked"))
    links, meta = paged(query.order_by(Link.id.desc()), page)
    clicks = click_counts(db, [link.id for link in links])
    return {
        "items": [
            {
                "id": link.id,
                "title": link.title,
                "url": link.url,
                "username": link.user.username,
                "is_blocked": link.is_blocked,
                "created_at": link.created_at,
                "clicks": clicks.get(link.id, 0),
            }
            for link in links
        ],
        **meta,
    }


@router.patch("/links/{link_id}")
def update_link(
    link_id: int,
    data: AdminLinkUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    link = db.get(Link, link_id)
    if link is None or not link.is_public:
        raise HTTPException(404, "Link not found.")
    if link.is_blocked != data.is_blocked:
        link.is_blocked = data.is_blocked
        log(
            db,
            admin,
            "Blocked link" if data.is_blocked else "Unblocked link",
            f"{link.title} (@{link.user.username})",
        )
        db.commit()
    return {"id": link.id, "is_blocked": link.is_blocked}


@router.get("/reports")
def list_reports(
    status: str = Query("open", pattern="^(all|open|resolved|dismissed)$"),
    page: int = Query(1, ge=1),
    db: Session = Depends(get_db),
):
    query = db.query(Report)
    if status != "all":
        query = query.filter(Report.status == status)
    reports, meta = paged(query.order_by(Report.id.desc()), page)
    return {
        "items": [
            {
                "id": r.id,
                "reason": r.reason,
                "details": r.details,
                "status": r.status,
                "created_at": r.created_at,
                "user": {
                    "id": r.user.id,
                    "username": r.user.username,
                    "is_suspended": r.user.is_suspended,
                },
            }
            for r in reports
        ],
        **meta,
    }


@router.patch("/reports/{report_id}")
def update_report(
    report_id: int,
    data: ReportUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    report = db.get(Report, report_id)
    if report is None:
        raise HTTPException(404, "Report not found.")
    if report.status != data.status:
        report.status = data.status
        report.resolved_at = None if data.status == "open" else utcnow()
        verb = {"open": "Reopened", "resolved": "Resolved", "dismissed": "Dismissed"}
        log(db, admin, f"{verb[data.status]} report about", f"@{report.user.username}")
        db.commit()
    return {"id": report.id, "status": report.status}


@router.get("/activity")
def activity(page: int = Query(1, ge=1), db: Session = Depends(get_db)):
    actions, meta = paged(db.query(AdminAction).order_by(AdminAction.id.desc()), page)
    return {
        "items": [
            {
                "id": a.id,
                "admin_name": a.admin_name,
                "action": a.action,
                "target": a.target,
                "created_at": a.created_at,
            }
            for a in actions
        ],
        **meta,
    }
