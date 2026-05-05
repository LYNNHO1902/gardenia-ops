"""Forum — structure minimale (enrichissement Phase 2)."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_current_user, get_db
from app.models import ForumPost, User
from app.schemas import ForumPostCreate, ForumPostOut

router = APIRouter(prefix="/api/forum", tags=["forum"])


@router.get("/posts", response_model=list[ForumPostOut])
def list_posts(db: Session = Depends(get_db)):
    return db.query(ForumPost).order_by(ForumPost.created_at.desc()).limit(100).all()


@router.post("/posts", response_model=ForumPostOut, status_code=201)
def create_post(
    payload: ForumPostCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    post = ForumPost(user_id=user.id, **payload.model_dump())
    db.add(post)
    db.commit()
    db.refresh(post)
    return post
