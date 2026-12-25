from datetime import datetime, timezone

from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)

    display_name = Column(String, nullable=True)
    bio = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)
    socials = Column(JSON, nullable=False, default=list)
    theme = Column(JSON, nullable=False, default=dict)
    is_published = Column(Boolean, nullable=False, default=True)

    role = Column(String, nullable=False, default="user")
    is_suspended = Column(Boolean, nullable=False, default=False)
    # Bumped to invalidate every token issued so far.
    token_version = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), nullable=True, default=utcnow)
    last_login_at = Column(DateTime(timezone=True), nullable=True)

    links = relationship("Link", back_populates="user", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="user", cascade="all, delete-orphan")
    collections = relationship(
        "Collection", back_populates="user", cascade="all, delete-orphan"
    )


class Collection(Base):
    __tablename__ = "collections"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    position = Column(Integer, nullable=False, default=0)
    user_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    user = relationship("User", back_populates="collections")


class Link(Base):
    __tablename__ = "links"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    url = Column(String, nullable=False)
    description = Column(String, nullable=True)
    is_public = Column(Boolean, default=True, nullable=False)
    is_featured = Column(Boolean, nullable=False, default=False)
    position = Column(Integer, nullable=False, default=0, index=True)
    starts_at = Column(DateTime(timezone=True), nullable=True)
    ends_at = Column(DateTime(timezone=True), nullable=True)
    # Set by an admin; the owner can see it but not undo it.
    is_blocked = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), nullable=True, default=utcnow)

    collection_id = Column(
        Integer, ForeignKey("collections.id", ondelete="SET NULL"), nullable=True
    )
    user_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    user = relationship("User", back_populates="links")


class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    is_public = Column(Boolean, default=True, nullable=False)
    is_pinned = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), nullable=True, default=utcnow)
    updated_at = Column(DateTime(timezone=True), nullable=True, default=utcnow, onupdate=utcnow)

    collection_id = Column(
        Integer, ForeignKey("collections.id", ondelete="SET NULL"), nullable=True
    )
    user_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    user = relationship("User", back_populates="notes")


class Event(Base):
    """One page view or link click. No IP address is stored."""

    __tablename__ = "events"
    __table_args__ = (Index("ix_events_user_created", "user_id", "created_at"),)

    id = Column(Integer, primary_key=True)
    kind = Column(String, nullable=False)  # "view" | "click"
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    link_id = Column(
        Integer, ForeignKey("links.id", ondelete="SET NULL"), nullable=True, index=True
    )
    source = Column(String, nullable=False, default="Direct")
    device = Column(String, nullable=False, default="Desktop")
    # Hash that changes daily, so visits can be counted but not followed.
    visitor = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    reason = Column(String, nullable=False)
    details = Column(String, nullable=True)
    status = Column(String, nullable=False, default="open")  # open | resolved | dismissed
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    user = relationship("User")


class AdminAction(Base):
    """Audit trail. Names are copied in so entries outlive the accounts."""

    __tablename__ = "admin_actions"

    id = Column(Integer, primary_key=True)
    admin_name = Column(String, nullable=False)
    action = Column(String, nullable=False)
    target = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utcnow, index=True)
