# Déployer PharmaPro pour une nouvelle pharmacie

C'est le cœur de la valeur du produit : la même base de code sert n'importe quelle pharmacie.
Deux façons de faire, selon le contexte commercial.

## Méthode 1 — Nouveau tenant sur une instance déjà déployée

Si plusieurs pharmacies partagent le même serveur/déploiement :

1. Insérer une nouvelle ligne dans la table `tenants` (nom, slug unique, logo, couleur, coordonnées).
2. Créer le premier compte administrateur pour cette pharmacie via la table `users`, rattaché au
   `tenant_id` créé à l'étape 1.
3. La pharmacie se connecte via son propre sous-domaine ou son slug (ex: `pharmapro.app/pharmacie-b`),
   et toutes ses données (médicaments, stock, ventes...) restent isolées grâce au `tenant_id`.

## Méthode 2 — Déploiement dédié par pharmacie (recommandé pour débuter)

Chaque pharmacie a sa propre instance (son propre serveur ou sous-domaine), avec sa propre base
de données, mais **exactement le même code**.

Étapes pour livrer PharmaPro à une nouvelle pharmacie :

1. Cloner/déployer le code tel quel (aucune modification du code source).
2. Dans `.env` du backend, définir `DEFAULT_TENANT_SLUG` avec le slug de la nouvelle pharmacie.
3. Lancer le script de seed adapté (nom, adresse, téléphone, email, couleur, logo) pour créer le
   tenant et le premier compte admin.
4. Livrer les identifiants de connexion au client.
5. Le client peut ensuite personnaliser lui-même (page Paramètres) : nom affiché, logo, couleur,
   coordonnées — sans intervention technique.
6. Importer son propre catalogue de médicaments (manuellement ou via import, prévu en Phase 4).

## Ce qui change d'une pharmacie à l'autre

| Élément | Où c'est configuré |
|---|---|
| Nom, logo, couleur | Table `tenants`, modifiable via la page Paramètres |
| Coordonnées (adresse, téléphone, email) | Table `tenants` |
| Catalogue de médicaments | Table `medicines`, propre à chaque `tenant_id` |
| Utilisateurs et rôles | Table `users`, propre à chaque `tenant_id` |
| Tout le reste (code, design, fonctionnalités) | **Identique pour tous les clients** |

## Ce que ça change pour l'activité commerciale

Chaque nouvelle pharmacie cliente ne nécessite pas de nouveau développement — seulement une
configuration (quelques minutes) et un accompagnement à la prise en main. C'est ce qui permet de
vendre PharmaPro comme un produit reproductible plutôt que comme un site sur-mesure à chaque fois.
