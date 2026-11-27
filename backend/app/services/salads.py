"""Logique métier des salades (CRUD + règle R7)."""
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..errors import ConflictError, NotFoundError
from ..models import Category, OrderLine, Salad
from ..schemas import SaladIn


def list_salads(db: Session, category: Category | None, search: str | None, available: bool | None) -> list[Salad]:
    stmt = select(Salad).order_by(Salad.id)
    if category:
        stmt = stmt.where(Salad.category == category)
    if available is not None:
        stmt = stmt.where(Salad.is_available == available)
    if search:
        like = f"%{search.strip().lower()}%"
        stmt = stmt.where(or_(func.lower(Salad.name).like(like), func.lower(Salad.description).like(like)))
    return list(db.scalars(stmt))


def get_salad(db: Session, salad_id: int) -> Salad:
    salad = db.get(Salad, salad_id)
    if salad is None:
        raise NotFoundError("Salade introuvable.")
    return salad


def _check_name_free(db: Session, name: str, ignore_id: int | None = None) -> None:
    other = db.scalar(select(Salad).where(func.lower(Salad.name) == name.strip().lower()))
    if other is not None and other.id != ignore_id:
        raise ConflictError("Une salade porte déjà ce nom.")


def create_salad(db: Session, data: SaladIn) -> Salad:
    _check_name_free(db, data.name)
    salad = Salad(**data.model_dump())
    salad.name = salad.name.strip()
    db.add(salad)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ConflictError("Une salade porte déjà ce nom.")
    return salad


def update_salad(db: Session, salad_id: int, data: SaladIn) -> Salad:
    salad = get_salad(db, salad_id)
    _check_name_free(db, data.name, ignore_id=salad_id)
    for key, value in data.model_dump().items():
        setattr(salad, key, value)
    salad.name = salad.name.strip()
    db.commit()
    return salad


def delete_salad(db: Session, salad_id: int) -> None:
    salad = get_salad(db, salad_id)
    used = db.scalar(select(func.count()).select_from(OrderLine).where(OrderLine.salad_id == salad_id))
    if used:  # R7
        raise ConflictError("Cette salade figure dans des commandes : rendez-la indisponible au lieu de la supprimer.")
    db.delete(salad)
    db.commit()
