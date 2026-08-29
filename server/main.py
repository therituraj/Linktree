from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import User
from schemas import SignUpRequest, SignInRequest
from auth import (
    hash_password,
    verify_password,
    create_access_token,
)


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

    # Hash password
    password_hash = hash_password(
        user_data.password
    )

    # Create user
    new_user = User(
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
    access_token = create_access_token({
        "sub": str(user.id),
        "email": user.email,
    })

    return {
        "message": "Login successful",
        "user": {
            "id": user.id,
            "email": user.email,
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

    return {
        "users": [
            {
                "id": user.id,
                "email": user.email,
            }
            for user in users
        ]
    }