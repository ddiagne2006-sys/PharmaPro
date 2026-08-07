# Architecture — PharmaPro

## 1. Vue d'ensemble

PharmaPro est une application web en deux parties qui partagent une seule API :

- **Site public** : vitrine consultable par tout visiteur (accueil, catalogue, services, à propos, contact).
- **Application d'administration** : portail protégé par authentification, réservé au personnel de la pharmacie.

```
┌─────────────────────────┐        ┌─────────────────────────┐
│   Frontend (React/Vite)  │  HTTP  │   Backend (Node/Express) │
│  - Site public           │◄──────►│  - API REST              │
│  - Portail admin (SPA)   │  JSON  │  - Auth JWT               │
└─────────────────────────┘        │  - Logique métier         │
                                    └────────────┬─────────────┘
                                                 │
                                        ┌────────▼────────┐
                                        │  Base de données │
                                        │  (SQLite/Postgres)│
                                        └──────────────────┘
```

## 2. Choix techniques et justifications

| Choix | Raison |
|---|---|
| Node.js + Express | Standard, léger, facile à déployer sur n'importe quel hébergeur (VPS, Render, Railway) |
| React + Vite | Développement rapide, écosystème mature, build optimisé |
| SQLite en développement | Zéro configuration, un seul fichier, idéal pour démarrer/tester |
| PostgreSQL-ready en production | Le code utilise une couche d'accès aux données compatible SQL standard, migration simple vers Postgres pour la production réelle |
| JWT (JSON Web Token) | Authentification sans état, adaptée à une API séparée du frontend |
| Architecture multi-tenant | Une seule base de code sert plusieurs pharmacies (voir `MULTI_TENANT.md`) |

## 3. Principe multi-tenant

Chaque pharmacie cliente est un **tenant** (locataire). Toutes les données métier (médicaments, stock, ventes, patients...) sont rattachées à un `tenant_id`. Un seul déploiement peut donc, à terme, servir plusieurs pharmacies isolées les unes des autres, ou bien être déployé une fois par pharmacie avec sa propre base — les deux modèles sont possibles sans changer le code.

La configuration visuelle et administrative (nom, logo, couleurs, coordonnées) est stockée dans la table `tenant_settings` et injectée dynamiquement dans le frontend au chargement — voir `MULTI_TENANT.md`.

## 4. Organisation du code

### Backend (`/backend`)
```
src/
├── config/       Connexion base de données, variables d'environnement
├── models/       Définition des tables et requêtes (couche données)
├── controllers/  Logique métier par domaine (médicaments, stock, ventes...)
├── routes/       Définition des routes API REST
├── middleware/   Authentification, vérification des rôles, gestion des erreurs
└── server.js     Point d'entrée de l'application
```

### Frontend (`/frontend`)
```
src/
├── pages/        Une page = un fichier (Accueil, Dashboard, Médicaments...)
├── components/   Composants réutilisables (boutons, tableaux, cartes...)
├── context/       État global (utilisateur connecté, tenant actif)
├── api/          Fonctions d'appel à l'API backend
└── styles/       Design system (couleurs, typographie, espacements)
```

## 5. Sécurité (voir aussi Phase 10)

- Mots de passe hashés avec bcrypt (jamais stockés en clair)
- Authentification par JWT avec expiration
- Rôles utilisateurs (admin, pharmacien, caissier) contrôlant l'accès aux fonctionnalités
- Validation des entrées côté serveur sur toutes les routes
- Variables sensibles (clés, secrets) dans `.env`, jamais commit dans le dépôt

## 6. Évolutivité

Chaque module métier (médicaments, stock, caisse, fournisseurs, patients...) est isolé dans son propre modèle/contrôleur/route, ce qui permet d'ajouter ou de modifier un module sans toucher aux autres.
