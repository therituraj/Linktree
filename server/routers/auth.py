from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from auth import DUMMY_HASH, create_access_token, hash_password, verify_password
from database import get_db
from dependencies import RateLimit
from models import User, utcnow
from schemas import MeOut, SignInRequest, SignUpRequest, check_username
from services import find_by_email, find_by_username

router = APIRouter(prefix="/api", tags=["auth"])

signin_limit = RateLimit(limit=10, seconds=300)
signup_limit = RateLimit(limit=10, seconds=3600)


def session_for(user: User) -> dict:
    return {
        "access_token": create_access_token(user),
        "token_type": "bearer",
        "user": MeOut.model_validate(user),
    }


@router.get("/username-available/{username}")
def username_available(username: str, db: Session = Depends(get_db)):
    try:
        username = check_username(username)
    except ValueError as error:
        return {"available": False, "reason": str(error)}
    if find_by_username(db, username):
        return {"available": False, "reason": "That username is taken."}
    return {"available": True, "reason": None}


@router.post("/signup", status_code=201, dependencies=[Depends(signup_limit)])
def signup(data: SignUpRequest, db: Session = Depends(get_db)):
    if find_by_email(db, data.email):
        raise HTTPException(409, "An account with that email already exists.")
    if find_by_username(db, data.username):
        raise HTTPException(409, "That username is taken.")

    user = User(
        username=data.username,
        email=data.email,
        password_hash=hash_password(data.password),
        last_login_at=utcnow(),
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "That username or email is taken.") from None
    return session_for(user)


@router.post("/signin", dependencies=[Depends(signin_limit)])
def signin(data: SignInRequest, db: Session = Depends(get_db)):
    user = find_by_email(db, data.email)
    valid = verify_password(data.password, user.password_hash if user else DUMMY_HASH)
    if not user or not valid:
        raise HTTPException(401, "That email and password don't match.")
    if user.is_suspended:
        raise HTTPException(403, "This account is suspended.")

    user.last_login_at = utcnow()
    db.commit()
    return session_for(user)
