"""Mon Jardin : liste / ajout / suppression de plantes persos."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.deps import get_current_user, get_db
from app.models import Plant, User, UserPlant
from app.schemas import UserPlantCreate, UserPlantOut

router = APIRouter(prefix="/api/garden", tags=["garden"])


@router.get("", response_model=list[UserPlantOut])
def list_my_garden(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(UserPlant)
        .options(joinedload(UserPlant.plant))
        .filter(UserPlant.user_id == user.id)
        .order_by(UserPlant.added_at.desc())
        .all()
    )


@router.post("", response_model=UserPlantOut, status_code=201)
def add_to_garden(
    payload: UserPlantCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plant = db.query(Plant).filter(Plant.id == payload.plant_id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Plant not found")

    item = UserPlant(
        user_id=user.id,
        plant_id=payload.plant_id,
        nickname=payload.nickname,
        notes=payload.notes,
    )
    db.add(item)
    try:
        db.commit()
    except IntegrityError as err:
        db.rollback()
        raise HTTPException(
        status_code=409,
        detail="Plant already in your garden"
    ) from err
    db.refresh(item)
    return item


@router.delete("/{user_plant_id}", status_code=204)
def remove_from_garden(
    user_plant_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(UserPlant).filter(UserPlant.id == user_plant_id, UserPlant.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
