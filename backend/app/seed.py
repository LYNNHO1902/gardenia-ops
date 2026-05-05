"""Seed de l'admin au démarrage."""

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import User
from app.security import hash_password, verify_password


def seed_admin(db: Session) -> None:
    settings = get_settings()
    email = settings.ADMIN_EMAIL.lower()
    password = settings.ADMIN_PASSWORD

    existing = db.query(User).filter(User.email == email).first()
    if existing is None:
        try:
            db.add(
                User(
                    email=email,
                    password_hash=hash_password(password),
                    full_name="Administrator",
                    role="admin",
                )
            )
            db.commit()
        except IntegrityError:
            db.rollback()  # quelqu’un l’a créé en même temps
        return

    if not verify_password(password, existing.password_hash):
        existing.password_hash = hash_password(password)
        db.commit()
