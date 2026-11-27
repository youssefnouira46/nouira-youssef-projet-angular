# Checklist finale – exigences de l'énoncé

Légende : **Exécuté** = lancé réellement et réussi ; **Non exécuté** = écrit mais pas lancé dans l'environnement de génération (voir en bas).

## 1. Angular
| Exigence | Où | Vérification |
|---|---|---|
| Composants réutilisables `@Input` / `@Output` | `shared/components/` : `salad-card`, `quantity-stepper`, `confirm-dialog`, `category-chips`, `status-badge`, `empty-state` | Compilé (`ng build`) ; `salad-card` testé |
| `@if` / `@for` | Tous les templates (ex. `menu.component.ts`) | Compilé |
| Pipe personnalisé | `shared/pipes/tnd.pipe.ts`, `status-label.pipe.ts` | **Exécuté** (`pipes.spec.ts`) |
| Services et injection de dépendances | `core/services/*` (`inject()`) | **Exécuté** (tests) |
| Routage avec paramètre de route | `/menu/:id` (`salad-detail.component.ts`), `/admin/salades/:id/modifier` | Compilé ; non testé dans un navigateur |
| Formulaires réactifs + validateur personnalisé | `checkout.component.ts`, `salad-form.component.ts` ; `tunisianPhone`, `pickupTime`, `imageUrl` | **Exécuté** (`validators.spec.ts`) |
| `HttpClient` avec CRUD complet | `salad.service.ts`, `order.service.ts` | Compilé ; appels réels non testés dans un navigateur |
| État par services + Signals | `CartService`, `SaladService`, `OrderService`, `AuthService`, `ToastService` | **Exécuté** (`cart.service.spec.ts`) |
| Tests d'un service et d'un composant | `cart.service.spec.ts`, `salad-card.component.spec.ts` | **Exécuté** : 33 tests passent (`ng test`) |
| Bonus : guard | `core/guards/auth.guard.ts` | **Exécuté** (`auth.guard.spec.ts`) |
| Bonus : interceptors | `core/interceptors/` (jeton, erreurs) | Compilé ; non testé |
| Lazy loading, strict, SCSS, standalone | `app.routes.ts`, `tsconfig.json`, `angular.json` | **Exécuté** (`ng build` production OK) |

## 2. API FastAPI
| Exigence | Où | Vérification |
|---|---|---|
| Swagger sur `/swagger` | `backend/app/main.py` | **Exécuté** (HTTP 200 via Uvicorn, base SQLite) |
| Résumé, description, schémas, codes de réponse | `backend/app/routers/*.py` | Test `test_swagger_available` + relecture |
| 2 entités avec CRUD complet (Salad, Order) | `routers/salads.py`, `routers/orders.py` | **Exécuté** (35 tests pytest) |
| Règles R1 à R7 | `backend/app/services/` | **Exécuté** (pytest) |
| Authentification JWT, routes admin protégées (401) | `deps.py`, `security.py` | **Exécuté** (pytest) |
| Alembic + seed idempotent | `backend/alembic/`, `app/seed.py` | **Exécuté sur SQLite** (migration + seed lancé 2 fois, sans doublon) ; **non exécuté sur PostgreSQL** |

## 3. Docker
| Exigence | Où | Vérification |
|---|---|---|
| `docker compose up --build` | `docker-compose.yml` | **Non exécuté** (Docker indisponible) |
| Dockerfile frontend multi-étapes Node → Nginx | `frontend/Dockerfile`, `nginx.conf` | **Non exécuté** (le `ng build` équivalent a été exécuté) |
| Dockerfile backend | `backend/Dockerfile` | **Non exécuté** (commandes équivalentes exécutées hors conteneur) |
| PostgreSQL 16, volume, healthcheck, `service_healthy` | `docker-compose.yml` | **Non exécuté** |
| `.dockerignore`, `.env.example` sans secret | racine, `frontend/`, `backend/` | Relu |

## 4. README
| Exigence | Où | Vérification |
|---|---|---|
| Prérequis, commande, URL, compte de démo, section Sources | `README.md` | Relu |
| Capture `docs/swagger.png` | emplacement documenté | **À faire par l'étudiant** (fichier absent) |

## 5. Structure
| Exigence | Où | Vérification |
|---|---|---|
| Arborescence demandée, `.gitkeep`, `scripts/git-init.sh` | racine | Script **exécuté** dans une copie : commits conventionnels créés |

## 6. Design
Palette, Outfit, coins arrondis, en-tête flou, hero, pastilles, tiroir de panier, squelettes, états vides, modales, notifications, responsive, focus visibles, aucun emoji : implémentés dans `styles.scss` et les composants. **Rendu visuel non vérifié dans un navigateur** (aucune capture réalisée).

---

## Ce qui n'a PAS été exécuté (à faire avant le rendu)
1. `docker compose up --build` (Docker indisponible pendant la génération) : lancez-le et vérifiez http://localhost:4200 et http://localhost:5000/swagger.
2. Migration Alembic sur **PostgreSQL** (testée uniquement sur SQLite).
3. Parcours complet dans un navigateur : commande, connexion admin, changement de statut, rendu responsive.
4. Capture `docs/swagger.png`.
