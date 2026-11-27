# Décisions techniques d'architecture (Green Bowl)

| # | Décision | Justification |
|---|---|---|
| 1 | **Nom « Green Bowl »** centralisé dans `index.html`, `app.html` et `home.component.ts` | Facilite la maintenance et la cohérence visuelle |
| 2 | **Prix en `Numeric(8,3)` / `Decimal`** côté serveur, sérialisés en `number` JSON (`PlainSerializer`) | Évite les erreurs d'arrondi financier tout en respectant les 3 décimales du dinar tunisien (TND) |
| 3 | **Logique métier isolée dans `app/services/`**, routeurs légers | Séparation stricte des responsabilités et tests unitaires simplifiés |
| 4 | **Exceptions métier `AppError`** converties en JSON `{detail}` dans `main.py` | Codes HTTP cohérents (400, 404, 409) sans coupler les services à `HTTPException` |
| 5 | **Validation à deux niveaux** : structure par Pydantic (422) et règles métier R1–R4 par les services (400) | Distinction claire entre une erreur de format de requête et une contrainte métier |
| 6 | **Heure courante injectable** dans `check_pickup_time(pickup, now)` | Permet des tests unitaires déterministes sans dépendre de l'horloge système |
| 7 | **Gestion du fuseau horaire `Africa/Tunis`** | Conversion des horaires locaux du formulaire `datetime-local` en `timestamptz` côté base |
| 8 | **Normalisation des numéros tunisiens** en 8 chiffres (suppression du préfixe `+216`) | Garantit un format homogène en base de données |
| 9 | **Fusion des lignes identiques dans une commande** (plafond total à 10 unités) | Empêche le contournement de la limite maximale par article |
| 10 | **Authentification JWT (HS256) via `HTTPBearer`** | Intégration native avec le bouton *Authorize* de Swagger UI |
| 11 | **Hachage des mots de passe avec `argon2-cffi`** | Standard cryptographique recommandé pour la sécurité des comptes administrateurs |
| 12 | **Statuts stockés en `VARCHAR`** | Simplifie l'évolution des migrations Alembic sur PostgreSQL |
| 13 | **Swagger UI exposé sur `/swagger`** et schéma sur `/api/openapi.json` | Conformité avec le cahier des charges et documentation complète de chaque endpoint |
| 14 | **Angular 22 Standalone + Signals** | Architecture moderne et performante sans la complexité de NgRx |
| 15 | **Gestion d'état réactive dans les services avec `signal()` et `computed()`** | Synchronisation automatique de l'interface (panier, connexion, notifications) |
| 16 | **Persistance du panier et du jeton dans `localStorage`** (protégée par `try/catch`) | Conserve la session et le panier en cas d'actualisation de la page |
| 17 | **Transmission de la confirmation via l'état de navigation du routeur (`state`)** | Évite d'exposer les détails de la commande dans l'URL |
| 18 | **Double validation des horaires** (`pickupTime` côté client, `Africa/Tunis` côté serveur) | Retour visuel immédiat pour l'utilisateur tout en gardant le serveur comme autorité |
| 19 | **Intercepteurs fonctionnels (`authInterceptor` et `errorInterceptor`)** | Injection automatique du jeton Bearer et gestion centralisée des erreurs HTTP (401, 400, 409, 422) |
| 20 | **Feuilles de style SCSS modulaires avec variables CSS** | Design léger, responsive et sans dépendance externe lourde |
| 21 | **Illustrations SVG locales par défaut** (`public/salads/bowl-N.svg`) | Garantit un affichage rapide et fiable même hors ligne |
| 22 | **Configuration Docker avec valeurs par défaut** (`${VAR:-défaut}` dans `docker-compose.yml`) | Permet de démarrer immédiatement avec `docker compose up --build` sans exposer de secrets |
| 23 | **Architecture multi-conteneurs** (Frontend Nginx sur `4200`, API sur `5000`, PostgreSQL interne) | Isolation des services et sécurité de la base de données non exposée publiquement |
| 24 | **Tests automatisés rapides** (Vitest côté Angular, SQLite en mémoire avec Pytest côté FastAPI) | Exécution rapide des 68 tests unitaires et d'intégration |
