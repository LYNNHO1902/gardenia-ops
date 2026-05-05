"""Catalogue de plantes (lecture publique, création admin)."""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.deps import get_db, require_admin
from app.models import Plant
from app.schemas import PlantCreate, PlantOut

router = APIRouter(prefix="/api/plants", tags=["plants"])


@router.get("", response_model=list[PlantOut])
def list_plants(
    search: Optional[str] = Query(default=None, max_length=120),
    difficulty: Optional[str] = Query(default=None),
    indoor: Optional[bool] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(Plant)
    if search:
        like = f"%{search}%"
        q = q.filter((Plant.common_name.ilike(like)) | (Plant.scientific_name.ilike(like)))
    if difficulty:
        q = q.filter(Plant.difficulty == difficulty)
    if indoor is not None:
        q = q.filter(Plant.indoor == indoor)
    return q.order_by(Plant.common_name.asc()).all()


@router.get("/{plant_id}", response_model=PlantOut)
def get_plant(plant_id: int, db: Session = Depends(get_db)):
    plant = db.query(Plant).filter(Plant.id == plant_id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Plant not found")
    return plant


@router.post("", response_model=PlantOut, status_code=201)
def create_plant(payload: PlantCreate, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    plant = Plant(**payload.model_dump())
    db.add(plant)
    db.commit()
    db.refresh(plant)
    return plant


@router.delete("/{plant_id}", status_code=204)
def delete_plant(plant_id: int, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    plant = db.query(Plant).filter(Plant.id == plant_id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Plant not found")
    db.delete(plant)
    db.commit()