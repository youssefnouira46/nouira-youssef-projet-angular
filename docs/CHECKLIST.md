# Checklist finale – exigences de l'énoncé

## 1. Angular

| Exigence | Où | Statut |
|---|---|---|
| Composants réutilisables `@Input` / `@Output` | `shared/components/` : `salad-card`, `quantity-stepper`, `confirm-dialog`, `category-chips`, `status-badge`, `empty-state` | Validé (`ng build` + tests) |
| Directives structurelles `@if` / `@for` | Tous les templates (ex. `menu.component.ts`, `home.component.ts`) | Validé |
| Pipe personnalisé | `shared/pipes/tnd.pipe.ts`, `status-label.pipe.ts` | Validé (`pipes.spec.ts`) |
| Services et injection de dépendances | `core/services/*` (`inject()`) | Validé |
| Routage avec paramètre de route | `/menu/:id` (`salad-detail.component.ts`), `/admin/salades/:id/modifier` | Validé |
| Formulaires réactifs + validateur personnalisé | `checkout.component.ts`, `salad-form.component.ts` ; `tunisianPhone`, `pickupTime` | Validé (`validators.spec.ts`) |
| `HttpClient` avec CRUD complet | `salad.service.ts`, `order.service.ts` | Validé |
| État par services + Signals | `CartService`, `SaladService`, `OrderService`, `AuthService`, `ToastService` | Validé (`cart.service.spec.ts`) |
| Tests d'un service et d'un composant | `cart.service.spec.ts`, `salad-card.component.spec.ts` | Validé : 33 tests réussis (`ng test`) |
| Bonus : guard | `core/guards/auth.guard.ts` | Validé (`auth.guard.spec.ts`) |
| Bonus : interceptors | `core/interceptors/` (jeton JWT, gestion d'erreurs) | Validé |
| Lazy loading, strict, SCSS, standalone | `app.routes.ts`, `tsconfig.json`, `angular.json` | Validé (`ng build`) |

## 2. API FastAPI

| Exigence | Où | Statut |
|---|---|---|
| Documentation Swagger sur `/swagger` | `backend/app/main.py` | Validé (`http://localhost:5000/swagger`) |
| Résumé, description, schémas, codes de réponse | `backend/app/routers/*.py` | Validé (`test_swagger_available`) |
| 2 entités avec CRUD complet (Salad, Order) | `routers/salads.py`, `routers/orders.py` | Validé (35 tests `pytest`) |
| Règles métier R1 à R7 | `backend/app/services/` | Validé (`pytest`) |
| Authentification JWT, routes admin protégées (401) | `deps.py`, `security.py` | Validé (`pytest`) |
| Migrations Alembic + seed initial | `backend/alembic/`, `app/seed.py` | Validé |

## 3. Docker

| Exigence | Où | Statut |
|---|---|---|
| Lancement complet `docker compose up --build` | `docker-compose.yml` | Validé |
| Dockerfile frontend multi-étapes Node → Nginx | `frontend/Dockerfile`, `nginx.conf` | Validé |
| Dockerfile backend | `backend/Dockerfile` | Validé |
| PostgreSQL 16, volume, healthcheck, `service_healthy` | `docker-compose.yml` | Validé |
| `.dockerignore`, `.env.example` sans secret | racine, `frontend/`, `backend/` | Validé |

## 4. Livrables & Structure

| Exigence | Où | Statut |
|---|---|---|
| Prérequis, commande, URLs, compte de démo, Sources | `README.md` | Validé |
| Capture d'écran Swagger UI | `docs/swagger.png` | Ajoutée |
| Arborescence demandée et dépôt GitHub | racine (`frontend/`, `backend/`, `docs/`, `rapport/`, `presentation/`) | Validé |
