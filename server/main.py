from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pprint import pprint
from database import Base, engine, get_db
from models import User,Link,Note
from schemas import SignUpRequest, SignInRequest,LinkCreate,NoteCreate
from auth import (
    hash_password,
    verify_password,
    create_access_token,
)
from dependencies import get_current_user,get_current_user_optional


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI()


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "msg": "FastAPI server is running"
    }


# -------------------------
# SIGN UP
# -------------------------

@app.post("/api/signup")
def signup(
    user_data: SignUpRequest,
    db: Session = Depends(get_db),
):
    print(user_data)
    # Check if user already exists
    existing_user = (
        db.query(User)
        .filter(User.email == user_data.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )
    
    existing_username = (
        db.query(User)
        .filter(User.username == user_data.username)
        .first()
    )

    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken.",
        )



    # Hash password
    password_hash = hash_password(
        user_data.password
    )

    # Create user
    new_user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=password_hash,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create JWT
    access_token = create_access_token({
        "sub": str(new_user.id),
        "email": new_user.email,
    })

    return {
        "message": "Account created successfully",
        "user": {
            "id": new_user.id,
            "email": new_user.email,
        },
        "access_token": access_token,
        "token_type": "bearer",
    }


# -------------------------
# SIGN IN
# -------------------------

@app.post("/api/signin")
def signin(
    user_data: SignInRequest,
    db: Session = Depends(get_db),
):
    # Find user
    print(user_data)
    user = (
        db.query(User)
        .filter(User.email == user_data.email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    # Verify password
    password_valid = verify_password(
        user_data.password,
        user.password_hash,
    )

    if not password_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    # Create JWT
    access_token = create_access_token(
        user.id
    )

    return {
        "message": "Login successful",
        "user": {
            "id": user.id,
            "username": user.username,
        },
        "access_token": access_token,
        "token_type": "bearer",
    }

@app.get("/api/user")
def user(
    db: Session = Depends(get_db),
):
    # Find all users
    users = db.query(User).all()

    for user in users:
        pprint({
            column.name: getattr(user, column.name)
            for column in User.__table__.columns
        })

    return {
        "users": [
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
            }
            for user in users
        ]
    }


@app.get("/api/profile/{username}")
def get_profile(
    username: str,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional),
):
    # Find profile owner
    profile_user = (
        db.query(User)
        .filter(User.username == username)
        .first()
    )

    if not profile_user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Is the person viewing this page the owner?
    is_owner = (
        current_user is not None
        and current_user.id == profile_user.id
    )

    # Public content for everyone
    links_query = (
        db.query(Link)
        .filter(Link.user_id == profile_user.id)
    )

    notes_query = (
        db.query(Note)
        .filter(Note.user_id == profile_user.id)
    )

    # If owner is NOT viewing their own profile,
    # only return public content.
    if not is_owner:
        links_query = links_query.filter(Link.is_public == True)
        notes_query = notes_query.filter(Note.is_public == True)

    links = links_query.all()
    notes = notes_query.all()

    return {
        "id": profile_user.id,
        "username": profile_user.username,
        "links": [
            {
                "id": link.id,
                "title": link.title,
                "url": link.url,
                "is_public": link.is_public,
            }
            for link in links
        ],
        "notes": [
            {
                "id": note.id,
                "title": note.title,
                "content": note.content,
                "is_public": note.is_public,
            }
            for note in notes
        ],
    }


@app.get("/api/me")
def get_me(
    current_user: User = Depends(get_current_user),
):
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
    }

@app.get("/api/links")
def get_links(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    print("links:")
    links = db.query(Link).filter(Link.user_id == current_user.id).all()
    print(links)
    return links


@app.post("/api/links")
def create_link(
    link_data: LinkCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    link = Link(
        title=link_data.title,
        url=link_data.url,
        is_public=link_data.is_public,
        user_id=current_user.id,
    )

    db.add(link)
    db.commit()
    db.refresh(link)

    return {
        "message": "Link created successfully",
        "link": link,
    }


@app.get("/api/notes")
def get_notes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    print("notes:")
    notes = db.query(Note).filter(Link.user_id == current_user.id).all()
    print(notes)
    return notes


@app.post("/api/notes")
def create_note(
    note_data: NoteCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    note = Note(
        title=note_data.title,
        content=note_data.content,
        is_public=note_data.is_public,
        user_id=current_user.id,
    )

    db.add(note)
    db.commit()
    db.refresh(note)

    return {
        "message": "Note created successfully",
        "note": note,
    }
