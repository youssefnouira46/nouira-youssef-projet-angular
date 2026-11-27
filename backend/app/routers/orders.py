from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import current_admin
from ..models import OrderStatus
from ..schemas import ErrorOut, OrderIn, OrderOut, StatusIn
from ..services import orders as service

router = APIRouter(prefix="/orders", tags=["Commandes"])

E401 = {401: {"model": ErrorOut, "description": "Authentification requise"}}
E404 = {404: {"model": ErrorOut, "description": "Commande introuvable"}}


@router.post(
    "",
    response_model=OrderOut,
    status_code=201,
    summary="Passer une commande (public)",
    description=(
        "Crée une commande à retirer sur place, sans compte. Le serveur vérifie la disponibilité des salades (R1), "
        "le téléphone tunisien (R4) et l'heure de retrait (R3), puis calcule le total (R5)."
    ),
    responses={
        400: {"model": ErrorOut, "description": "Règle métier non respectée (salade indisponible, téléphone, heure de retrait)"},
        422: {"description": "Corps de requête invalide (champ manquant, quantité hors 1-10, panier vide)"},
    },
)
def create_order(data: OrderIn, db: Session = Depends(get_db)):
    return service.create_order(db, data)


@router.get(
    "",
    response_model=list[OrderOut],
    summary="Lister les commandes (admin)",
    description="Renvoie les commandes, les plus récentes d'abord. Filtre optionnel par statut.",
    responses=E401,
)
def list_orders(
    status: OrderStatus | None = Query(default=None, description="new, ready, collected ou cancelled"),
    db: Session = Depends(get_db),
    _=Depends(current_admin),
):
    return service.list_orders(db, status)


@router.get(
    "/{order_id}",
    response_model=OrderOut,
    summary="Détail d'une commande (admin)",
    description="Renvoie une commande avec ses lignes.",
    responses={**E401, **E404},
)
def get_order(order_id: int, db: Session = Depends(get_db), _=Depends(current_admin)):
    return service.get_order(db, order_id)


@router.patch(
    "/{order_id}/status",
    response_model=OrderOut,
    summary="Changer le statut d'une commande (admin)",
    description="Transitions autorisées : new → ready → collected ; new ou ready → cancelled. Toute autre transition renvoie 409.",
    responses={
        **E401,
        **E404,
        409: {"model": ErrorOut, "description": "Transition de statut interdite"},
        422: {"description": "Statut inconnu"},
    },
)
def change_status(order_id: int, data: StatusIn, db: Session = Depends(get_db), _=Depends(current_admin)):
    return service.change_status(db, order_id, data.status)


@router.delete(
    "/{order_id}",
    status_code=204,
    summary="Supprimer une commande (admin)",
    description="Supprime la commande et ses lignes (cascade).",
    responses={**E401, **E404},
)
def delete_order(order_id: int, db: Session = Depends(get_db), _=Depends(current_admin)):
    service.delete_order(db, order_id)
    return Response(status_code=204)
