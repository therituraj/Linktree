from fastapi import APIRouter, Depends, HTTPException, Response, UploadFile
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

import storage
from auth import hash_password, verify_password
from config import MAX_AVATAR_BYTES
from database import get_db
from dependencies import get_current_user
from models import Collection, Link, Note, User, utcnow
from routers.auth import session_for
from schemas import (
    AccountDelete,
    CollectionOut,
    LinkOut,
    MeOut,
    NoteOut,
    PasswordChange,
    ProfileUpdate,
    ThemeUpdate,
)
from services import analytics, delete_user, find_by_username

router = APIRouter(prefix="/api", tags=["account"])


def image_extension(data: bytes) -> str | None:
    """Identify an image by its content, not by the name the browser sent."""
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return "gif"
    return None


@router.get("/me", response_model=MeOut)
def get_me(user: User = Depends(get_current_user)):
    return user


@router.put("/me", response_model=MeOut)
def update_me(
    data: ProfileUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    changes = data.model_dump(exclude_unset=True)
    for required in ("username", "socials", "is_published"):
        if changes.get(required, ...) is None:
            del changes[required]

    if "username" in changes:
        other = find_by_username(db, changes["username"])
        if other and other.id != user.id:
            raise HTTPException(409, "That username is taken.")

    for field, value in changes.items():
        setattr(user, field, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "That username is taken.") from None
    return user


@router.put("/me/theme", response_model=MeOut)
def update_theme(
    data: ThemeUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user.theme = data.theme.model_dump(exclude_none=True)
    db.commit()
    return user


@router.post("/me/avatar", response_model=MeOut)
def upload_avatar(
    file: UploadFile,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    data = file.file.read(MAX_AVATAR_BYTES + 1)
    if len(data) > MAX_AVATAR_BYTES:
        raise HTTPException(413, "Choose an image smaller than 2 MB.")
    extension = image_extension(data)
    if extension is None:
        raise HTTPException(415, "Choose a PNG, JPEG, WebP or GIF image.")

    previous = user.avatar_url
    user.avatar_url = storage.save(data, extension)
    db.commit()
    storage.delete(previous)
    return user


@router.delete("/me/avatar", response_model=MeOut)
def delete_avatar(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    previous = user.avatar_url
    user.avatar_url = None
    db.commit()
    storage.delete(previous)
    return user


@router.get("/uploads/{name}")
def get_upload(name: str):
    """Pictures come from a private bucket through here. Names are never reused, so
    browsers may keep them for good."""
    data, media_type = storage.load(name)
    return Response(
        data,
        media_type=media_type,
        headers={"Cache-Control": "public, max-age=31536000, immutable"},
    )


@router.put("/me/password")
def change_password(
    data: PasswordChange,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(data.current_password, user.password_hash):
        raise HTTPException(400, "Your current password is incorrect.")
    user.password_hash = hash_password(data.new_password)
    user.token_version += 1  # signs out every other device
    db.commit()
    return session_for(user)


@router.post("/me/delete", status_code=204)
def delete_account(
    data: AccountDelete,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(data.password, user.password_hash):
        raise HTTPException(400, "That password is incorrect.")
    if user.role == "admin":
        admins = db.query(User).filter(User.role == "admin", User.is_suspended.is_(False))
        if admins.count() == 1:
            raise HTTPException(
                409, "You are the only admin. Make someone else an admin first."
            )
    delete_user(db, user)


@router.get("/me/export")
def export_data(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    def rows(model, schema):
        items = db.query(model).filter(model.user_id == user.id).order_by(model.id)
        return [schema.model_validate(item).model_dump(mode="json") for item in items]

    links = rows(Link, LinkOut)
    for link in links:
        del link["clicks"]
    return {
        "exported_at": utcnow(),
        "profile": MeOut.model_validate(user),
        "collections": rows(Collection, CollectionOut),
        "links": links,
        "notes": rows(Note, NoteOut),
    }


@router.get("/analytics")
def get_analytics(
    range: str = "30d",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    days = {"7d": 7, "30d": 30, "90d": 90}.get(range)
    if days is None:
        raise HTTPException(422, "Range must be 7d, 30d or 90d.")
    return analytics(db, days, user.id)
