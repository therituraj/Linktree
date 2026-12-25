"""Profile pictures in Neon Object Storage, through its S3-compatible API.

The database keeps an address such as /api/uploads/<name>, never the bucket's own, so
moving to another branch or bucket doesn't touch any rows.
"""

import logging
import re
import secrets
from functools import cache

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import HTTPException

from config import S3_ACCESS_KEY, S3_BUCKET, S3_ENDPOINT, S3_REGION, S3_SECRET_KEY

log = logging.getLogger("uvicorn.error")

PREFIX = "/api/uploads/"
FOLDER = "avatars/"
MEDIA_TYPES = {
    "png": "image/png",
    "jpg": "image/jpeg",
    "webp": "image/webp",
    "gif": "image/gif",
}
NAME = re.compile(r"[0-9a-f]{32}\.(png|jpg|webp|gif)")
FAILURES = (BotoCoreError, ClientError)


class StorageError(Exception):
    pass


def missing_settings() -> list[str]:
    required = {
        "AWS_ENDPOINT_URL_S3": S3_ENDPOINT,
        "AWS_REGION": S3_REGION,
        "AWS_ACCESS_KEY_ID": S3_ACCESS_KEY,
        "AWS_SECRET_ACCESS_KEY": S3_SECRET_KEY,
    }
    return [name for name, value in required.items() if not value]


@cache
def client():
    # Everything is passed explicitly, so boto3 never picks up AWS keys from elsewhere.
    return boto3.client(
        "s3",
        endpoint_url=S3_ENDPOINT,
        region_name=S3_REGION,
        aws_access_key_id=S3_ACCESS_KEY,
        aws_secret_access_key=S3_SECRET_KEY,
        config=Config(
            signature_version="s3v4",
            s3={"addressing_style": "path"},  # the only style Neon supports
            request_checksum_calculation="when_required",
            response_checksum_validation="when_required",
            connect_timeout=5,
            read_timeout=15,
            retries={"max_attempts": 3, "mode": "standard"},
        ),
    )


def error_code(error: Exception) -> str:
    return error.response["Error"]["Code"] if isinstance(error, ClientError) else ""


def put(name: str, data: bytes) -> None:
    client().put_object(
        Bucket=S3_BUCKET,
        Key=FOLDER + name,
        Body=data,
        ContentType=MEDIA_TYPES[name.rpartition(".")[2]],
    )


def save(data: bytes, extension: str) -> str:
    """Store an image and return its address."""
    if missing_settings():
        raise HTTPException(503, "Picture uploads aren't set up on this server yet.")
    name = f"{secrets.token_hex(16)}.{extension}"
    try:
        put(name, data)
    except FAILURES as error:
        log.error("Upload to storage failed: %s", error)
        raise HTTPException(502, "Couldn't store the picture. Try again.") from None
    return PREFIX + name


def load(name: str) -> tuple[bytes, str]:
    if not NAME.fullmatch(name) or missing_settings():
        raise HTTPException(404, "Not found.")
    try:
        data = client().get_object(Bucket=S3_BUCKET, Key=FOLDER + name)["Body"].read()
    except FAILURES as error:
        if error_code(error) == "NoSuchKey":
            raise HTTPException(404, "Not found.") from None
        log.error("Reading from storage failed: %s", error)
        raise HTTPException(502, "Couldn't load the picture.") from None
    return data, MEDIA_TYPES[name.rpartition(".")[2]]


def delete(address: str | None) -> None:
    """Best effort: a leftover file is better than failing what the user asked for."""
    if not address or not address.startswith(PREFIX) or missing_settings():
        return
    try:
        client().delete_object(
            Bucket=S3_BUCKET, Key=FOLDER + address.removeprefix(PREFIX)
        )
    except FAILURES as error:
        log.warning("Couldn't delete %s from storage: %s", address, error)


def check() -> str:
    """Create the bucket if needed, then prove that writing and reading both work."""
    if missing := missing_settings():
        raise StorageError(f"not set up. Missing in server/.env: {', '.join(missing)}")
    created = False
    probe = FOLDER + "setup-check"
    try:
        try:
            client().head_bucket(Bucket=S3_BUCKET)
        except ClientError as error:
            if error_code(error) not in ("404", "NoSuchBucket"):
                raise
            client().create_bucket(Bucket=S3_BUCKET)
            created = True
        client().put_object(Bucket=S3_BUCKET, Key=probe, Body=b"ok")
        client().get_object(Bucket=S3_BUCKET, Key=probe)["Body"].read()
        client().delete_object(Bucket=S3_BUCKET, Key=probe)
    except FAILURES as error:
        raise StorageError(str(error)) from None
    return f'bucket "{S3_BUCKET}" {"created" if created else "found"}, reading and writing work.'
