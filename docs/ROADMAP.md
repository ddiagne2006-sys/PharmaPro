# Feuille de route — PharmaPro

| Phase | Contenu | Statut |
|---|---|---|
| 1 | Fondations : architecture, design system, authentification, base de données, navigation | ✅ Fait |
| 2 | Site public (accueil, catalogue, services, à propos, contact) | ✅ Fait |
| 3 | Tableau de bord (statistiques réelles, alertes) | ✅ Fait |
| 4 | Gestion des médicaments (CRUD complet) | ✅ Fait (import/export en masse à ajouter plus tard) |
| 5 | Gestion du stock (mouvements, alertes péremption/seuil) | ✅ Fait |
| 6 | Gestion des ventes / caisse | ✅ Fait |
| 7 | Fournisseurs | ✅ Fait |
| 8 | Patients | ✅ Fait (avec historique d'achats) |
| 9 | Rapports et statistiques | ✅ Fait |
| 10 | Sécurité renforcée, sauvegardes, déploiement production | ✅ Fait (bases posées) |

**Les 10 phases du plan initial sont maintenant toutes livrées et testées.** PharmaPro est un
logiciel de gestion de pharmacie fonctionnel de bout en bout : site public, authentification,
médicaments, stock, ventes, fournisseurs, patients, utilisateurs, rapports, et sécurité de base.

## Détail — modules livrés

### Site public
- [x] Accueil, Catalogue (connecté à la base), Services, À propos, Contact

### Portail admin
- [x] Tableau de bord (ventes du jour, alertes stock en temps réel)
- [x] Médicaments (CRUD complet)
- [x] Stock (CRUD, alertes seuil bas + péremption proche, décrément automatique à la vente)
- [x] Caisse (panier, association patient optionnelle, modes de paiement, reçu)
- [x] Fournisseurs (CRUD complet)
- [x] Patients (CRUD complet, historique d'achats)
- [x] Utilisateurs (création, rôles, activation/désactivation — réservé admin)
- [x] Rapports & Statistiques (chiffre d'affaires 30j/mois, top médicaments, ventes par jour,
      répartition des paiements)
- [x] Paramètres (nom, adresse, téléphone, email, couleur — personnalisable sans toucher au code)

### Sécurité et exploitation
- [x] Mots de passe hashés (bcrypt), JWT avec expiration, rôles (admin/pharmacien/caissier)
- [x] Protection anti-brute-force sur la connexion (5 tentatives, blocage 15 min)
- [x] Avertissement au démarrage si `JWT_SECRET` n'a pas été changé
- [x] Script de sauvegarde de la base de données (`npm run backup`, 30 sauvegardes conservées)
- [x] Isolation stricte des données par pharmacie (multi-tenant, testée)

## Pistes d'amélioration futures (au-delà du plan initial)

Ces points ne bloquent pas une mise en service, mais valent la peine d'être adressés avec le temps :

- [x] Reçu imprimable après une vente (fait)
- [x] Upload de logo pour la pharmacie (fait)
- [x] Changement de mot de passe (auto-service + réinitialisation par un admin) (fait)
- [x] Import de médicaments en masse (CSV et Excel, avec rapport d'erreurs) (fait)
- Envoi réel du formulaire de contact du site public (email ou notification)
- Logo de la pharmacie (au-delà de la couleur) dans les Paramètres
- Migration vers PostgreSQL pour un usage à plus grande échelle (voir `docs/INSTALL.md`)
- Récupération de mot de passe oublié (actuellement : réinitialisation manuelle par un admin)
- Suivi des stocks par lot/numéro de série pour une traçabilité réglementaire plus fine
- Interface mobile dédiée pour les livraisons

## Comment reprendre ce projet plus tard

Toute la logique suit le même schéma partout : `route → controller → model`, autant côté
médicaments que caisse ou patients. Pour ajouter une nouvelle fonctionnalité, il suffit de suivre
ce même schéma en s'inspirant d'un module existant proche (ex: s'inspirer de `Fournisseurs` pour
un nouveau module de gestion simple).
