#!/usr/bin/env python3
"""Safely replace all admin accounts in a JanSamadhan SQLite database.

The password is entered with hidden input and hashed using the same format as
Services/PasswordService.cs (PBKDF2-HMAC-SHA256, 100,000 iterations, 16-byte
salt, 32-byte key). Nothing is written to the repository or shell history.
"""

from __future__ import annotations

import argparse
import base64
import getpass
import hashlib
import os
import re
import secrets
import sqlite3
import sys
from datetime import datetime
from pathlib import Path

ITERATIONS = 100_000
SALT_BYTES = 16
KEY_BYTES = 32
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(SALT_BYTES)
    derived = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, ITERATIONS, dklen=KEY_BYTES
    )
    return base64.b64encode(salt).decode("ascii") + "." + base64.b64encode(derived).decode("ascii")


def verify_password(password_hash: str, password: str) -> bool:
    try:
        salt_b64, expected_b64 = password_hash.split(".", 1)
        salt = base64.b64decode(salt_b64, validate=True)
        expected = base64.b64decode(expected_b64, validate=True)
    except Exception:
        return False
    actual = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, ITERATIONS, dklen=len(expected)
    )
    return secrets.compare_digest(actual, expected)


def rotate_admin(db_path: Path, email: str, password: str, name: str = "Administrator") -> Path:
    """Delete all Admins rows and insert one new admin. Returns backup path."""
    if not db_path.is_file():
        raise ValueError(f"Database file not found: {db_path}")
    if not EMAIL_RE.match(email):
        raise ValueError("Enter a valid admin email address.")
    if len(password) < 12:
        raise ValueError("Password must be at least 12 characters.")
    if not name.strip():
        raise ValueError("Admin name cannot be empty.")

    timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    backup_path = db_path.with_name(f"{db_path.stem}.backup-{timestamp}.db")

    src = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
    try:
        dst = sqlite3.connect(backup_path)
        try:
            src.backup(dst)
        finally:
            dst.close()
    finally:
        src.close()

    password_hash = hash_password(password)
    if not verify_password(password_hash, password):
        raise RuntimeError("Password hash self-check failed; database was not modified.")

    con = sqlite3.connect(db_path, timeout=10)
    try:
        tables = {
            row[0]
            for row in con.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name='Admins'"
            )
        }
        if "Admins" not in tables:
            raise ValueError("The 'Admins' table does not exist in this database.")

        with con:
            con.execute("BEGIN IMMEDIATE")
            con.execute("DELETE FROM Admins")
            con.execute(
                "INSERT INTO Admins (Name, Email, PasswordHash) VALUES (?, ?, ?)",
                (name.strip(), email.strip(), password_hash),
            )

        count = con.execute("SELECT COUNT(*) FROM Admins").fetchone()[0]
        if count != 1:
            raise RuntimeError(f"Expected exactly 1 admin row after update, found {count}.")
    finally:
        con.close()

    return backup_path


def main() -> int:
    parser = argparse.ArgumentParser(description="Rotate the sole JanSamadhan admin account.")
    parser.add_argument(
        "--db",
        default=os.environ.get("JANSAMADHAN_DB", "JanSamadhan.db"),
        help="Path to JanSamadhan.db (default: ./JanSamadhan.db)",
    )
    parser.add_argument(
        "--name",
        default=os.environ.get("ADMIN_NAME", "Administrator"),
        help="Admin display name (default: Administrator)",
    )
    args = parser.parse_args()
    db_path = Path(args.db).expanduser().resolve()

    email = input("New admin email: ").strip()
    password = getpass.getpass("New admin password (hidden, 12+ chars): ")
    confirm = getpass.getpass("Confirm new admin password: ")
    if password != confirm:
        print("Passwords do not match. Nothing changed.", file=sys.stderr)
        return 1

    try:
        backup = rotate_admin(db_path, email, password, args.name)
    except (ValueError, sqlite3.Error, RuntimeError) as exc:
        print(f"Rotation failed: {exc}", file=sys.stderr)
        return 1

    print("Admin credentials rotated successfully (1 admin row).")
    print(f"Backup saved to: {backup}")
    print("Now restart the app with a fresh Data Protection key ring to invalidate old sessions.")
    print("Also update ADMIN_EMAIL and ADMIN_PASSWORD in your host environment for future fresh-DB seeding.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
