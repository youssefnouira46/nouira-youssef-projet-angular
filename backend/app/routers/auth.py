from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import current_admin
from ..models import User
from ..schemas import ErrorOut, LoginIn, TokenOut, UserOut
from ..security import create_token, verify_password

router = APIRouter(prefix="/auth", tags=["Authentification"])


@router.post(
    "/login",
    response_model=TokenOut,
    summary="Connexion de l'administrateur",
    description="Vérifie l'email et le mot de passe et renvoie un jeton JWT à placer dans l'en-tête `Authorization: Bearer <jeton>`.",
    responses={401: {"model": ErrorOut, "description": "Identifiants incorrects"}, 422: {"description": "Corps de requête invalide"}},
)
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.strip().lower()))
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect.")
    return TokenOut(access_token=create_token(user.email))


@router.get(
    "/me",
    response_model=UserOut,
    summary="Utilisateur connecté",
    description="Renvoie le compte associé au jeton fourni.",
    responses={401: {"model": ErrorOut, "description": "Jeton absent, invalide ou expiré"}},
)
def me(user: User = Depends(current_admin)):
    return user
