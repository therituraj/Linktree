from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)

    # --- new: profile fields used by Profile.tsx ---
    bio = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)

    # --- new: appearance settings used by Appearance.tsx + public LinkPages ---
    # Stores the LinkPageTheme object as-is: { background, backgroundColor,
    # gradientFrom, gradientTo, accent, buttonStyle, buttonRadius, font }
    theme = Column(JSON, nullable=False, default=dict)

    links = relationship("Link", back_populates="user", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="user", cascade="all, delete-orphan")


class Link(Base):
    __tablename__ = "links"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    url = Column(String, nullable=False)
    is_public = Column(Boolean, default=True, nullable=False)

    # --- new: persists drag-and-drop order from Dashboard.tsx ---
    position = Column(Integer, nullable=False, default=0, index=True)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    user = relationship("User", back_populates="links")


class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    is_public = Column(Boolean, default=True, nullable=False)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    user = relationship("User", back_populates="notes")