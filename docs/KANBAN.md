# Issues Kanban suggérées (une par tâche)

## Backend
1. Modèles SQLAlchemy et migration Alembic initiale
2. Schémas Pydantic (salades, commandes, authentification)
3. Authentification JWT (`/auth/login`, `/auth/me`) et hachage argon2
4. CRUD des salades + règle R7
5. Création de commande : règles R1 à R5
6. Gestion des statuts (R6), liste, détail et suppression des commandes
7. Documentation Swagger (résumés, descriptions, codes de réponse)
8. Script de seed idempotent
9. Tests pytest des règles métier et des droits d'accès
10. Dockerfile du backend

## Frontend
11. Initialisation Angular, routes paresseuses, styles globaux (variables CSS)
12. Modèles et services (`SaladService`, `OrderService`, `AuthService`, `ToastService`)
13. `CartService` (Signals + localStorage)
14. Pipes `tnd` et `statusLabel`
15. Validateurs `tunisianPhone` et `pickupTime`
16. Composants partagés (salad-card, category-chips, quantity-stepper, status-badge, confirm-dialog, toast, empty-state)
17. Page d'accueil
18. Menu (filtres, recherche) et détail avec paramètre de route
19. Tiroir de panier, page panier et formulaire de commande, confirmation
20. Guard et intercepteurs (jeton, erreurs)
21. Admin : connexion, liste et formulaire des salades
22. Admin : commandes (filtre, changement de statut, suppression)
23. Tests unitaires (service, composant, pipe, validateurs, guard)
24. Dockerfile multi-étapes et `nginx.conf`

## Livrables
25. `docker-compose.yml`, `.env.example`, `.dockerignore`
26. README, capture `docs/swagger.png`, section Sources
27. Rapport (`rapport/`) et présentation (`presentation/`)
28. Vérification finale (`docs/CHECKLIST.md`) et poussée sur GitHub
