"""Links, notes and the collections that group them."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from dependencies import get_current_user
from models import Collection, Link, Note, User
from schemas import (
    CollectionInput,
    CollectionOut,
    LinkCreate,
    LinkOut,
    LinkUpdate,
    NoteCreate,
    NoteOut,
    NoteUpdate,
    Reorder,
)
from services import apply_order, check_collection, click_counts, next_position, owned

router = APIRouter(prefix="/api", tags=["content"])


def link_out(link: Link, clicks: int = 0) -> LinkOut:
    out = LinkOut.model_validate(link)
    out.clicks = clicks
    return out


# --- Links ---


@router.get("/links", response_model=list[LinkOut])
def get_links(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    links = (
        db.query(Link).filter(Link.user_id == user.id).order_by(Link.position, Link.id).all()
    )
    counts = click_counts(db, [link.id for link in links])
    return [link_out(link, counts.get(link.id, 0)) for link in links]


@router.post("/links", response_model=LinkOut, status_code=201)
def create_link(
    data: LinkCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    check_collection(db, data.collection_id, user)
    link = Link(
        **data.model_dump(), user_id=user.id, position=next_position(db, Link, user)
    )
    db.add(link)
    db.commit()
    return link_out(link)


@router.put("/links/reorder", status_code=204)
def reorder_links(
    data: Reorder,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    apply_order(db, Link, user, data.order)


@router.put("/links/{link_id}", response_model=LinkOut)
def update_link(
    link_id: int,
    data: LinkUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    link = owned(db, Link, link_id, user)
    changes = data.model_dump(exclude_unset=True)
    if "collection_id" in changes:
        check_collection(db, changes["collection_id"], user)
    for field, value in changes.items():
        setattr(link, field, value)
    if link.starts_at and link.ends_at and link.ends_at <= link.starts_at:
        raise HTTPException(422, "The end time must be after the start time.")
    db.commit()
    return link_out(link, click_counts(db, [link.id]).get(link.id, 0))


@router.delete("/links/{link_id}", status_code=204)
def delete_link(
    link_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.delete(owned(db, Link, link_id, user))
    db.commit()


# --- Notes ---


@router.get("/notes", response_model=list[NoteOut])
def get_notes(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Note)
        .filter(Note.user_id == user.id)
        .order_by(Note.is_pinned.desc(), Note.updated_at.desc().nulls_last(), Note.id.desc())
        .all()
    )


@router.post("/notes", response_model=NoteOut, status_code=201)
def create_note(
    data: NoteCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    check_collection(db, data.collection_id, user)
    note = Note(**data.model_dump(), user_id=user.id)
    db.add(note)
    db.commit()
    return note


@router.put("/notes/{note_id}", response_model=NoteOut)
def update_note(
    note_id: int,
    data: NoteUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    note = owned(db, Note, note_id, user)
    changes = data.model_dump(exclude_unset=True)
    if "collection_id" in changes:
        check_collection(db, changes["collection_id"], user)
    for field, value in changes.items():
        setattr(note, field, value)
    db.commit()
    return note


@router.delete("/notes/{note_id}", status_code=204)
def delete_note(
    note_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.delete(owned(db, Note, note_id, user))
    db.commit()


# --- Collections ---


@router.get("/collections", response_model=list[CollectionOut])
def get_collections(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Collection)
        .filter(Collection.user_id == user.id)
        .order_by(Collection.position, Collection.id)
        .all()
    )


@router.post("/collections", response_model=CollectionOut, status_code=201)
def create_collection(
    data: CollectionInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    collection = Collection(
        name=data.name, user_id=user.id, position=next_position(db, Collection, user)
    )
    db.add(collection)
    db.commit()
    return collection


@router.put("/collections/reorder", status_code=204)
def reorder_collections(
    data: Reorder,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    apply_order(db, Collection, user, data.order)


@router.put("/collections/{collection_id}", response_model=CollectionOut)
def rename_collection(
    collection_id: int,
    data: CollectionInput,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    collection = owned(db, Collection, collection_id, user)
    collection.name = data.name
    db.commit()
    return collection


@router.delete("/collections/{collection_id}", status_code=204)
def delete_collection(
    collection_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Removes the grouping only. Its links and notes stay, ungrouped."""
    collection = owned(db, Collection, collection_id, user)
    for model in (Link, Note):
        db.query(model).filter(model.collection_id == collection.id).update(
            # Pin updated_at so regrouping doesn't count as an edit.
            {"collection_id": None}
            | ({"updated_at": Note.updated_at} if model is Note else {}),
            synchronize_session=False,
        )
    db.delete(collection)
    db.commit()
