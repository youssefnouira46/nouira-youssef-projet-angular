# Décisions techniques (pour la soutenance)

| # | Décision | Raison |
|---|---|---|
| 1 | **Nom « Green Bowl »** centralisé dans `index.html`, `app.html` et `home.component.ts` | Facile à renommer |
| 2 | **Prix en `Numeric(8,3)` / `Decimal`** côté serveur, envoyés en nombres JSON (`PlainSerializer`) | Pas d'erreurs d'arrondi sur l'argent ; le dinar a 3 décimales ; Angular reçoit des `number` |
| 3 | **Règles métier dans `app/services/`**, routeurs minces | Séparation des responsabilités, tests simples, explicable à l'oral |
| 4 | **Erreurs métier = exceptions `AppError`** converties en JSON `{detail}` dans `main.py` | Codes HTTP cohérents (400, 404, 409) sans `HTTPException` dans les services |
| 5 | **R2 (lignes, quantité 1–10) validée par Pydantic → 422** ; R1, R3, R4 par le service → 400 | Une structure invalide est une erreur de format (422) ; une règle métier violée est une erreur 400 |
| 6 | **Heure « maintenant » injectable** dans `check_pickup_time(pickup, now)` | Tests déterministes de R3 sans dépendre de l'horloge |
| 7 | **Heure de retrait sans fuseau = heure de Tunis** | Le champ `datetime-local` n'envoie pas de fuseau ; stockée en `timestamptz` |
| 8 | **Téléphone normalisé** en 8 chiffres (préfixe +216 retiré) avant stockage | Données homogènes |
| 9 | **Lignes d'une même salade fusionnées** (quantité totale ≤ 10) | Évite de contourner la limite de 10 |
| 10 | **JWT (HS256) via `HTTPBearer`**, login en JSON | Simple ; bouton *Authorize* de Swagger ; pas de flux OAuth2 formulaire inutile |
| 11 | **argon2-cffi** pour le hachage | Algorithme recommandé, API directe (pas de passlib) |
| 12 | **Enums stockés en `VARCHAR`** (pas de type ENUM PostgreSQL) | Migrations Alembic plus simples |
| 13 | **Swagger sur `/swagger`**, schéma OpenAPI sur `/api/openapi.json` | Imposé par l'énoncé ; chaque route a résumé, description, schémas et codes de réponse |
| 14 | **Angular 22 standalone + Signals, zoneless** | Version stable actuelle ; état simple sans NgRx |
| 15 | **État dans les services avec `signal`** (`SaladService`, `OrderService`, `CartService`, `ToastService`, `AuthService`) | Exigence « services + Signals » |
| 16 | **Panier et jeton dans `localStorage`** (avec `try/catch`) | Persistance au rechargement |
| 17 | **Confirmation via l'état de navigation du routeur** | Imposé ; si la page est rechargée, retour au menu (documenté sur la page) |
| 18 | **`pickupTime` utilise l'heure du navigateur** | Confort uniquement ; le serveur reste l'autorité (Africa/Tunis) |
| 19 | **Intercepteurs fonctionnels** : jeton ; erreurs (401 → déconnexion, 400/409/422 → message, autres → notification) | Bonus de l'énoncé |
| 20 | **SCSS maison**, variables CSS, pas de bibliothèque d'UI | Imposé ; légèreté |
| 21 | **Illustrations SVG par défaut** (`public/salads/bowl-N.svg`) ; `image_url` prioritaire | Aucune URL de photo inventée |
| 22 | **Inlining des polices désactivé au build** (`optimization.fonts=false`) | Le build ne doit pas dépendre d'Internet ; la police est chargée par le navigateur avec repli `system-ui` |
| 23 | **Valeurs par défaut dans `docker-compose.yml`** (`${VAR:-défaut}`) | `docker compose up --build` fonctionne sans `.env` ; aucun vrai secret dans le dépôt |
| 24 | **Backend publié sur 5000** (Swagger) ; **base non publiée** | Imposé |
| 25 | **Tests backend sur SQLite en mémoire** | Rapides, sans service externe ; la logique ne dépend pas de PostgreSQL |
| 26 | **Pas de fonctionnalités hors cahier des charges** (pas de comptes clients, paiement, statistiques) | Simplicité |
| 27 | **Texte orange foncé (`--or-text`)** pour prix et erreurs | Contraste suffisant sur fond clair ; l'orange `#f2683c` reste pour les badges et fonds |
