"""Commands to run on the server.

    uv run python manage.py check
    uv run python manage.py make-admin you@example.com
    uv run python manage.py remove-admin you@example.com
    uv run python manage.py reset-password you@example.com
"""

import argparse
import getpass
import sys

import storage
from auth import hash_password
from database import SessionLocal, require_current_schema
from services import find_by_email


ACCOUNT_COMMANDS = ["make-admin", "remove-admin", "reset-password"]


def main() -> None:
    parser = argparse.ArgumentParser(description="Check the setup and manage accounts.")
    parser.add_argument("command", choices=["check", *ACCOUNT_COMMANDS])
    parser.add_argument("email", nargs="?")
    args = parser.parse_args()
    if args.command != "check" and not args.email:
        parser.error(f"{args.command} needs an email address")

    try:
        require_current_schema()
    except RuntimeError as error:
        sys.exit(str(error))

    if args.command == "check":
        print("Database: connected and up to date.")
        try:
            print(f"Storage: {storage.check()}")
        except storage.StorageError as error:
            sys.exit(f"Storage: {error}")
        return

    with SessionLocal() as db:
        user = find_by_email(db, args.email)
        if user is None:
            sys.exit(f"No account uses {args.email}. Sign up in the app first.")

        if args.command == "reset-password":
            password = getpass.getpass("New password: ")
            if len(password) < 8:
                sys.exit("Use at least 8 characters.")
            user.password_hash = hash_password(password)
            user.token_version += 1
            print(f"Password changed for @{user.username}.")
        else:
            user.role = "admin" if args.command == "make-admin" else "user"
            print(f"@{user.username} is now {'an admin' if user.role == 'admin' else 'a regular user'}.")
        db.commit()


if __name__ == "__main__":
    main()
