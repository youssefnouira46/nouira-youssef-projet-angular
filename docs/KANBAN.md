# Suivi du projet – Green Bowl (GitHub Projects)

Organisation du tableau Kanban sur GitHub (`Suivi du projet - Green Bowl`) avec les 5 colonnes :
`📌 Backlog` | `📝 À faire` | `🔄 En cours` | `👀 En revue` | `✅ Terminé`

## Liste des Issues et sous-tâches réalisées

### 1. Cahier des charges (`✅ Terminé`)
- [x] Analyse des besoins fonctionnels (parcours client sans compte, espace administrateur sécurisé)
- [x] Définition des règles métier (R1 à R7 : disponibilité, quantité max 10, créneaux de retrait 11h–21h, cycle de vie des statuts)

### 2. Maquettes (`✅ Terminé`)
- [x] Conception de l'identité visuelle (palette verte/orange, typographie Outfit, responsive mobile/desktop)
- [x] Structuration des écrans : Accueil, Menu filtrable, Tiroir panier, Validation commande, Administration

### 3. Conception (`✅ Terminé`)
- [x] Modélisation de la base de données (entités `Salad`, `Order`, `OrderLine`, `AdminUser`)
- [x] Définition des contrats d'interface REST (schémas Pydantic et interfaces TypeScript)
- [x] Architecture modulaire Angular Standalone (`core/`, `features/`, `shared/`)

### 4. Développement Backend (`✅ Terminé`)
- [x] Configuration FastAPI, SQLAlchemy et migrations initiales Alembic
- [x] Authentification JWT (`/auth/login`, `/auth/me`) et hachage Argon2
- [x] CRUD complet des salades et gestion des commandes (règles R1 à R7)
- [x] Script d'initialisation idempotent (`seed.py`) et documentation Swagger UI (`/swagger`)

### 5. Développement Frontend (`✅ Terminé`)
- [x] Services Singletons et gestion d'état réactive par Signals (`CartService`, `AuthService`, `SaladService`, `OrderService`, `ToastService`)
- [x] Composants réutilisables (`salad-card`, `quantity-stepper`, `category-chips`, `status-badge`, `confirm-dialog`, `empty-state`)
- [x] Pipes personnalisés (`tnd`, `statusLabel`) et validateurs sur mesure (`tunisianPhone`, `pickupTime`)
- [x] Routage en Lazy Loading, `authGuard` et intercepteurs HTTP (`authInterceptor`, `errorInterceptor`)

### 6. Tests unitaires (`✅ Terminé`)
- [x] Tests Angular avec Vitest : `CartService`, `SaladCardComponent`, Pipes, Validateurs et `authGuard` (33 tests)
- [x] Tests API FastAPI avec Pytest : authentification, CRUD salades et règles métier commandes (35 tests)

### 7. Conteneurisation Docker (`✅ Terminé`)
- [x] Dockerfile multi-étapes Angular (build Node.js puis serveur Nginx avec reverse-proxy)
- [x] Dockerfile Backend FastAPI et orchestration complète via `docker-compose.yml` avec PostgreSQL 16

### 8. Rapport et Soutenance (`🔄 En cours`)
- [x] Rédaction du `README.md` et capture d'écran Swagger UI (`docs/swagger.png`)
- [ ] Finalisation du rapport PDF (`rapport/`) et du support de présentation (`presentation/`)
