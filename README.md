# Green Bowl – Bar à salades (Projet Angular)

Site d'un bar à salades **fictif** à Tunis : les clients parcourent le menu, remplissent un panier et passent une commande à retirer sur place (*click and collect*, paiement sur place, sans compte). Un administrateur unique gère le catalogue des salades et suit les commandes.

* **Module :** Développement Angular (Projet universitaire individuel)
* **Auteur :** Youssef Nouira – ICE4
* **Suivi Kanban :** [Suivi du projet - Green Bowl](https://github.com)

---

## Pile technique

| Couche | Technologies |
|---|---|
| **Frontend** | Angular 22 (composants standalone, TypeScript strict, SCSS, Signals, Reactive Forms, Lazy Loading, Guards & Interceptors) |
| **API REST** | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.0, Alembic, PyJWT, argon2-cffi |
| **Base de données** | PostgreSQL 16 |
| **Déploiement** | Docker Compose, Nginx (build multi-étapes) |
| **Tests** | `pytest` + `httpx` (backend), Vitest via `ng test` (frontend) |

---

## Prérequis

* **Docker** et **Docker Compose (v2)** — suffisent pour exécuter l'ensemble de l'application.
* *(Facultatif, pour le développement local sans Docker)* Node.js 22+ et Python 3.12+.

---

## Lancement (une seule commande)

À la racine du dépôt, exécutez :

```bash
docker compose up --build
```

Aucun fichier `.env` n'est requis au démarrage : des valeurs par défaut sont configurées dans `docker-compose.yml`. Pour personnaliser les variables (mot de passe de base, clé secrète JWT, horaires), copiez `.env.example` en `.env` et modifiez-le.

Au démarrage, le conteneur backend exécute automatiquement les migrations **Alembic** puis initialise les données de démonstration via un script idempotent (`seed.py`).

---

## URL d'accès

| Service | URL |
|---|---|
| **Application Web (Client)** | http://localhost:4200 |
| **Espace Administrateur** | http://localhost:4200/admin/login |
| **Documentation API (Swagger UI)** | http://localhost:5000/swagger |

La base de données PostgreSQL reste isolée sur le réseau interne Docker et n'est **pas** exposée sur la machine hôte.

---

## Compte de démonstration (Administrateur)

* **Email :** `admin@greenbowl.tn`
* **Mot de passe :** `Admin123!`

*(Le compte, les salades, les prix et les commandes initiales sont des données de démonstration fictives. Il n'y a pas d'inscription publique).*

---

## Documentation API – Swagger UI

L'API REST est documentée avec OpenAPI / Swagger UI sur `/swagger` (résumés, descriptions, schémas de requêtes/réponses et codes HTTP).

*![Documentation Swagger UI]*(docs/swagger.png)

---

## Règles métier implémentées

| Règle | Description | Implémentation |
|---|---|---|
| **R1** | Une commande ne peut contenir que des salades disponibles | `backend/app/services/orders.py` (`create_order`) |
| **R2** | Au moins une ligne par commande, quantité comprise entre 1 et 10 | Schéma `OrderIn` (`backend/app/schemas.py`) et service |
| **R3** | Heure de retrait valide (+20 min minimum, créneau 11 h – 21 h, aujourd'hui ou demain) | `check_pickup_time` (API) et `pickup-time.validator.ts` (Angular) |
| **R4** | Numéro de téléphone tunisien valide (8 chiffres commençant par 2, 4, 5, 7 ou 9) | `normalize_phone` (API) et `tunisian-phone.validator.ts` (Angular) |
| **R5** | Total calculé côté serveur avec prix unitaire figé au moment de la commande | `create_order` (`unit_price` dans `order_lines`) |
| **R6** | Transitions de statut strictes (`new` → `ready` → `collected` ou `cancelled`, sinon `409`) | `TRANSITIONS` / `change_status` |
| **R7** | Suppression interdite d'une salade déjà associée à une commande (`409 Conflict`) | `delete_salad` (`backend/app/services/salads.py`) |

---

## Tests automatisés

```bash
# Tests Backend (35 tests pytest sur SQLite en mémoire)
cd backend && python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
pytest

# Tests Frontend (33 tests Vitest : services, composants, pipes, validateurs, guards)
cd frontend && npm ci
npm run build
npx ng test --watch=false
```

---

## Développement sans Docker (facultatif)

```bash
# Terminal 1 : API FastAPI (avec SQLite en local)
cd backend && export DATABASE_URL=sqlite:///./dev.db
alembic upgrade head && python -m app.seed && uvicorn app.main:app --port 5000 --reload

# Terminal 2 : Frontend Angular (proxy /api vers localhost:5000 via proxy.conf.json)
cd frontend && npm ci && npm start
```

---

## Structure du dépôt

```text
nouira-youssef-projet-angular/
├── README.md
├── docker-compose.yml
├── .env.example
├── .gitignore
├── .dockerignore
├── frontend/       # Application Angular 22 (Dockerfile multi-étapes Node → Nginx, nginx.conf)
├── backend/        # API REST FastAPI (Dockerfile, alembic/, app/, tests/)
├── docs/           # DECISIONS.md, KANBAN.md, CHECKLIST.md, swagger.png
├── rapport/        # Rapport de projet (PDF)
├── presentation/   # Support de soutenance
└── scripts/        # git-init.sh
```

---

## Sources et références

* **Documentation officielle Angular** (https://angular.dev) : Signals, formulaires réactifs, routage paresseux, `HttpClient`, guards et intercepteurs fonctionnels.
* **Documentation officielle FastAPI** (https://fastapi.tiangolo.com), Pydantic v2, SQLAlchemy 2.0, Alembic, PyJWT et argon2-cffi.
* **Documentation Docker, PostgreSQL et Nginx** : images officielles `postgres:16-alpine`, `node:22-alpine` et `nginx:1.27-alpine`.
* **Typographie :** Police *Outfit* (Google Fonts, licence SIL OFL).
* **Ressources graphiques :** Illustrations SVG créées pour le projet dans `frontend/public/salads/`.
* **Outils d'assistance :** Claude (Anthropic) utilisé comme assistant de génération et de structuration initiale du code à partir du cahier des charges.
