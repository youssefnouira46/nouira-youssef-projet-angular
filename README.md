# Green Bowl – Bar à salades (projet Angular)

Site d'un bar à salades **fictif** à Tunis : les clients parcourent le menu, remplissent un panier et passent une commande à retirer sur place (click and collect, paiement sur place, sans compte). Un administrateur unique gère le menu et suit les commandes.

Projet universitaire individuel – module « Développement Angular ».
Auteur :NOUIRA YOUSSEF -ICE4

## Pile technique

| Couche | Technologies |
|---|---|
| Frontend | Angular 22 (composants standalone, TypeScript strict, SCSS, Signals, Reactive Forms, routes paresseuses) |
| API | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, PyJWT, argon2 |
| Base de données | PostgreSQL 16 |
| Déploiement | Docker Compose, Nginx |
| Tests | pytest + httpx (backend), Vitest via `ng test` (frontend) |

## Prérequis

* Docker et Docker Compose (v2) – c'est tout pour lancer le projet.
* (Facultatif, pour développer sans Docker) Node.js 22+ et Python 3.12.

## Lancement (une seule commande)

```bash
docker compose up --build
```

Aucun fichier `.env` n'est nécessaire : des valeurs de développement par défaut existent. Pour personnaliser (mot de passe de base, clé JWT, horaires), copiez `.env.example` en `.env` et modifiez-le.

Le backend applique automatiquement les migrations Alembic puis charge les données de démonstration (script idempotent) avant de démarrer.

## URL

| Service | URL |
|---|---|
| Application | http://localhost:4200 |
| Swagger UI (API) | http://localhost:5000/swagger |
| Espace admin | http://localhost:4200/admin/login |

La base PostgreSQL n'est **pas** publiée sur l'hôte.

## Compte de démonstration (administrateur)

* Email : `admin@greenbowl.tn`
* Mot de passe : `Admin123!`

Compte, salades, prix et commandes sont **fictifs** (données de démonstration). Il n'y a pas d'inscription.

## Capture Swagger

La capture de la documentation de l'API doit se trouver dans **`docs/swagger.png`** :
lancez le projet, ouvrez http://localhost:5000/swagger, dépliez les sections *Salades* et *Commandes*, puis enregistrez la capture à cet emplacement. *(Fichier à ajouter par l'étudiant.)*

## Règles métier

| Règle | Où |
|---|---|
| R1 salade disponible | `backend/app/services/orders.py` (`create_order`) |
| R2 au moins une ligne, quantité 1 à 10 | schéma `OrderIn` (`backend/app/schemas.py`) + contrôle dans le service |
| R3 heure de retrait (+20 min, 11 h–21 h, aujourd'hui/demain) | `check_pickup_time` ; côté Angular : `pickup-time.validator.ts` |
| R4 téléphone tunisien | `normalize_phone` ; côté Angular : `tunisian-phone.validator.ts` |
| R5 total calculé par le serveur, prix figé | `create_order` (`unit_price` dans `order_lines`) |
| R6 transitions de statut (409 sinon) | `TRANSITIONS` / `change_status` |
| R7 salade commandée non supprimable (409) | `delete_salad` (`backend/app/services/salads.py`) |

Le backend reste l'autorité : les validateurs Angular ne servent qu'au confort de saisie.

## Remplacer les illustrations par vos photos

Par défaut, chaque salade affiche une illustration SVG de `frontend/public/salads/` (`bowl-1.svg` … `bowl-6.svg`, choisie selon l'identifiant de la salade).

1. Copiez votre photo dans `frontend/public/salads/` (ex. `cesar.jpg`).
2. Dans l'espace admin, modifiez la salade et renseignez le champ **Image (URL)** : `/salads/cesar.jpg` (ou une URL `https://…`).
3. Relancez `docker compose up --build` si vous avez ajouté des fichiers.

Pour que ce soit automatique dès le seed, ajoutez `image_url="/salads/cesar.jpg"` à la salade dans `backend/app/seed.py`.

## Tests

```bash
# Backend
cd backend && python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
pytest

# Frontend
cd frontend && npm ci
npm run build
npx ng test --watch=false
```

Le backend est testé sur une base SQLite en mémoire (aucun PostgreSQL requis pour `pytest`).

## Développement sans Docker (facultatif)

```bash
# Terminal 1 : base + API (nécessite un PostgreSQL ; sinon DATABASE_URL=sqlite:///./dev.db)
cd backend && export DATABASE_URL=sqlite:///./dev.db
alembic upgrade head && python -m app.seed && uvicorn app.main:app --port 5000 --reload

# Terminal 2 : Angular (proxy /api vers localhost:5000 via proxy.conf.json)
cd frontend && npm ci && npm start
```

## Structure du dépôt

```
nom-prenom-projet-angular/
├── README.md  docker-compose.yml  .env.example  .gitignore  .dockerignore
├── frontend/   Angular (Dockerfile multi-étapes Node → Nginx, nginx.conf)
├── backend/    FastAPI (Dockerfile, alembic/, tests/)
├── docs/       DECISIONS.md, KANBAN.md, CHECKLIST.md
├── rapport/  presentation/
└── scripts/git-init.sh
```

Pour initialiser le dépôt Git avec des commits conventionnels (sans modifier aucune date) : `bash scripts/git-init.sh`.

## Sources

* Documentation officielle Angular (https://angular.dev) : Signals, formulaires réactifs, routage, `HttpClient`, intercepteurs fonctionnels.
* Documentation officielle FastAPI (https://fastapi.tiangolo.com), Pydantic v2, SQLAlchemy 2.0, Alembic, PyJWT, argon2-cffi.
* Documentation PostgreSQL, Docker et Nginx (images officielles `postgres:16-alpine`, `node:22-alpine`, `nginx:alpine`).
* Police **Outfit** (Google Fonts, licence SIL OFL).
* Maquette HTML de référence fournie avec l'énoncé (palette, composants, structure visuelle).
* Illustrations de bols : SVG générés pour ce projet, dont le dessin du bol s'inspire de la maquette fournie.
* **Assistance IA** : le code de départ a été produit avec l'aide de Claude (Anthropic) à partir du cahier des charges ; l'étudiant doit le relire, le comprendre et pouvoir le justifier (voir `docs/DECISIONS.md`).
* Aucun code n'a été copié d'un autre projet.
