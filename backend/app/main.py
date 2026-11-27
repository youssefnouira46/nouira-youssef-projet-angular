from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from .errors import AppError
from .routers import auth, orders, salads

DESCRIPTION = """
API du bar à salades **Green Bowl** (click and collect, paiement sur place).

* Routes publiques : menu et passage de commande.
* Routes administrateur : gestion du menu et des commandes (bouton **Authorize** avec le jeton de `/api/auth/login`).
"""

app = FastAPI(
    title="Green Bowl API",
    version="1.0.0",
    description=DESCRIPTION,
    docs_url="/swagger",
    redoc_url=None,
    openapi_url="/api/openapi.json",
)


@app.exception_handler(AppError)
async def app_error_handler(_: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})


for r in (auth.router, salads.router, orders.router):
    app.include_router(r, prefix="/api")


@app.get("/api/health", tags=["Technique"], summary="Vérification de l'état de l'API", include_in_schema=True)
def health():
    return {"status": "ok"}
