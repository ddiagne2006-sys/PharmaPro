# Guide d'installation — PharmaPro

## Prérequis

- Node.js 18 ou supérieur ([nodejs.org](https://nodejs.org))
- npm (installé avec Node.js)
- Un terminal (macOS/Linux) ou PowerShell/CMD (Windows)

## 1. Installation en local (développement)

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed    # crée la base de données SQLite + le compte admin de démo
npm run dev      # démarre l'API sur http://localhost:4000
```

Compte de démonstration créé automatiquement :
- Email : `admin@pharmacie-diagne.sn`
- Mot de passe : `admin1234`

### Frontend

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev      # démarre l'interface sur http://localhost:5173
```

Ouvrir `http://localhost:5173` dans le navigateur. Le site public s'affiche ; cliquer sur
« Espace pharmacien » pour accéder au portail de connexion.

## 2. Déploiement en production

### Option A — VPS (serveur dédié, ex: Hostinger, OVH, Contabo)

1. Installer Node.js sur le serveur.
2. Copier le dossier `backend/` sur le serveur, installer les dépendances (`npm install --production`).
3. Configurer `.env` avec les vraies valeurs (notamment `JWT_SECRET`, et `DATABASE_URL` si passage à PostgreSQL).
4. Utiliser un gestionnaire de process comme `pm2` pour garder l'API active : `pm2 start src/server.js --name pharmapro-api`.
5. Construire le frontend : `cd frontend && npm run build` → génère un dossier `dist/` à héberger (via Nginx, ou tout hébergeur de fichiers statiques).
6. Configurer Nginx en reverse proxy : `/api` → backend (port 4000), tout le reste → fichiers statiques du frontend.
7. Mettre en place un certificat HTTPS (Let's Encrypt / Certbot).

### Option B — Plateformes cloud (Render, Railway, Fly.io)

1. Déployer `backend/` comme service Node.js (commande de démarrage : `npm start`).
2. Déployer `frontend/` comme site statique (commande de build : `npm run build`, dossier de sortie : `dist`).
3. Renseigner les variables d'environnement dans le tableau de bord de la plateforme.
4. Mettre à jour `VITE_API_URL` dans le frontend pour pointer vers l'URL du backend déployé.

## 3. Passage de SQLite à PostgreSQL (pour la production à plus grande échelle)

SQLite convient très bien pour une seule pharmacie avec un volume modéré. Pour plusieurs
pharmacies sur un même serveur ou un fort volume de données, migrer vers PostgreSQL :

1. Créer une base PostgreSQL et renseigner `DATABASE_URL` dans `.env`.
2. Remplacer le module `better-sqlite3` par `pg` dans `backend/src/config/db.js` (la structure du
   schéma SQL reste quasiment identique, voir `database/schema.sql`).

Cette étape est prévue en Phase 10 (Sécurité, sauvegardes et déploiement).

## 4. Ajouter une nouvelle pharmacie cliente

Voir [MULTI_TENANT.md](MULTI_TENANT.md).

## 5. Sécurité — avant un déploiement réel

- **Change `JWT_SECRET`** dans `.env` (une chaîne aléatoire longue). Le serveur affiche un avertissement au démarrage si ce n'est pas fait.
- Les tentatives de connexion échouées sont limitées (5 essais, puis blocage de 15 minutes par email) pour empêcher le forçage de mot de passe.
- Seul le rôle `admin` peut créer des comptes ou modifier les paramètres de la pharmacie.
- Change le mot de passe du compte `admin@pharmacie-diagne.sn` dès que possible via la page **Utilisateurs** (ou directement en base) avant de livrer à un vrai client.

## 6. Sauvegarde de la base de données

```bash
cd backend
npm run backup
```

Crée une copie horodatée dans `backend/database/backups/` (30 dernières sauvegardes conservées automatiquement). En production, planifie cette commande une fois par jour via une tâche cron (Linux) ou le Planificateur de tâches (Windows).

## Dépannage

| Problème | Solution |
|---|---|
| `Cannot find module 'better-sqlite3'` | Lancer `npm install` dans le dossier `backend/` |
| Le frontend ne récupère pas les données | Vérifier que le backend tourne bien sur le port 4000 et que `VITE_API_URL` est correct |
| Erreur CORS | Vérifier `FRONTEND_URL` dans `backend/.env` |
