from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import current_admin
from ..models import Category
from ..schemas import ErrorOut, SaladIn, SaladOut
from ..services import salads as service

router = APIRouter(prefix="/salads", tags=["Salades"])

E401 = {401: {"model": ErrorOut, "description": "Authentification requise"}}
E404 = {404: {"model": ErrorOut, "description": "Salade introuvable"}}
E409 = {409: {"model": ErrorOut, "description": "Conflit (nom déjà utilisé ou salade présente dans des commandes)"}}
E422 = {422: {"description": "Corps de requête invalide"}}


@router.get(
    "",
    response_model=list[SaladOut],
    summary="Lister les salades",
    description="Renvoie le menu. Filtres optionnels : catégorie, recherche dans le nom/la description, disponibilité.",
)
def list_salads(
    category: Category | None = Query(default=None, description="classic, protein, veggie ou vegan"),
    search: str | None = Query(default=None, description="Texte recherché"),
    available: bool | None = Query(default=None, description="true = uniquement les salades disponibles"),
    db: Session = Depends(get_db),
):
    return service.list_salads(db, category, search, available)


@router.get(
    "/{salad_id}",
    response_model=SaladOut,
    summary="Détail d'une salade",
    description="Renvoie une salade par son identifiant.",
    responses=E404,
)
def get_salad(salad_id: int, db: Session = Depends(get_db)):
    return service.get_salad(db, salad_id)


@router.post(
    "",
    response_model=SaladOut,
    status_code=201,
    summary="Créer une salade (admin)",
    description="Ajoute une salade au menu. Le nom doit être unique.",
    responses={**E401, **E409, **E422},
)
def create_salad(data: SaladIn, db: Session = Depends(get_db), _=Depends(current_admin)):
    return service.create_salad(db, data)


@router.put(
    "/{salad_id}",
    response_model=SaladOut,
    summary="Modifier une salade (admin)",
    description="Remplace tous les champs de la salade (y compris sa disponibilité).",
    responses={**E401, **E404, **E409, **E422},
)
def update_salad(salad_id: int, data: SaladIn, db: Session = Depends(get_db), _=Depends(current_admin)):
    return service.update_salad(db, salad_id, data)


@router.delete(
    "/{salad_id}",
    status_code=204,
    summary="Supprimer une salade (admin)",
    description="Supprime une salade. Refusé (409) si elle figure dans des commandes : la rendre indisponible à la place.",
    responses={**E401, **E404, **E409},
)
def delete_salad(salad_id: int, db: Session = Depends(get_db), _=Depends(current_admin)):
    service.delete_salad(db, salad_id)
    return Response(status_code=204)
