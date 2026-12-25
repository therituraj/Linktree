from datetime import datetime, timedelta, timezone

from jose import jwt
from pwdlib import PasswordHash

from config import SECRET_KEY, SESSION_DAYS

ALGORITHM = "HS256"

password_hash = PasswordHash.recommended()

# Verified against when the email is unknown, so both cases take equally long.
DUMMY_HASH = password_hash.hash("not-a-real-password")


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return password_hash.verify(plain_password, hashed_password)


def create_access_token(user) -> str:
    payload = {
        "sub": str(user.id),
        "ver": user.token_version,
        "exp": datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
