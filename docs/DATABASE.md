# Base de données — PharmaPro

Le schéma complet (SQL exécutable) se trouve dans [`database/schema.sql`](../database/schema.sql).

## Tables principales

### `tenants`
Représente chaque pharmacie cliente utilisant le logiciel.
| Colonne | Type | Description |
|---|---|---|
| id | INTEGER PK | Identifiant unique |
| name | TEXT | Nom de la pharmacie |
| logo_url | TEXT | Chemin/URL du logo |
| address | TEXT | Adresse |
| phone | TEXT | Téléphone |
| email | TEXT | Email de contact |
| primary_color | TEXT | Couleur principale (personnalisation visuelle) |
| created_at | DATETIME | Date de création |

### `users`
Comptes du personnel ayant accès au portail admin.
| Colonne | Type | Description |
|---|---|---|
| id | INTEGER PK | Identifiant unique |
| tenant_id | INTEGER FK → tenants | Pharmacie de rattachement |
| full_name | TEXT | Nom complet |
| email | TEXT UNIQUE | Identifiant de connexion |
| password_hash | TEXT | Mot de passe hashé (bcrypt) |
| role | TEXT | admin / pharmacien / caissier |
| created_at | DATETIME | Date de création |

### `medicines`
Catalogue des médicaments.
| Colonne | Type | Description |
|---|---|---|
| id | INTEGER PK | Identifiant unique |
| tenant_id | INTEGER FK | Pharmacie de rattachement |
| name | TEXT | Nom du médicament |
| dci | TEXT | Dénomination commune internationale |
| category | TEXT | Catégorie thérapeutique |
| form | TEXT | Forme (comprimé, sirop, injectable...) |
| price | DECIMAL | Prix de vente |
| requires_prescription | BOOLEAN | Vente sur ordonnance |
| created_at | DATETIME | Date de création |

### `stock`
État du stock par médicament.
| Colonne | Type | Description |
|---|---|---|
| id | INTEGER PK | Identifiant unique |
| tenant_id | INTEGER FK | Pharmacie de rattachement |
| medicine_id | INTEGER FK → medicines | Médicament concerné |
| quantity | INTEGER | Quantité disponible |
| threshold_alert | INTEGER | Seuil d'alerte stock bas |
| expiry_date | DATE | Date de péremption du lot |
| supplier_id | INTEGER FK → suppliers | Fournisseur du lot |
| updated_at | DATETIME | Dernière mise à jour |

### `suppliers`
Fournisseurs de médicaments.
| Colonne | Type | Description |
|---|---|---|
| id | INTEGER PK | Identifiant unique |
| tenant_id | INTEGER FK | Pharmacie de rattachement |
| name | TEXT | Nom du fournisseur |
| contact_person | TEXT | Personne de contact |
| phone | TEXT | Téléphone |
| email | TEXT | Email |

### `patients`
Fiches patients (historique d'achats, allergies, etc.).
| Colonne | Type | Description |
|---|---|---|
| id | INTEGER PK | Identifiant unique |
| tenant_id | INTEGER FK | Pharmacie de rattachement |
| full_name | TEXT | Nom complet |
| phone | TEXT | Téléphone |
| date_of_birth | DATE | Date de naissance |
| notes | TEXT | Notes médicales / allergies |

### `sales` et `sale_items`
Ventes en caisse.
| Table | Colonnes clés |
|---|---|
| sales | id, tenant_id, user_id (caissier), patient_id (optionnel), total, payment_method, created_at |
| sale_items | id, sale_id FK, medicine_id FK, quantity, unit_price |

## Relations (résumé)

```
tenants 1──N users
tenants 1──N medicines
tenants 1──N suppliers
tenants 1──N patients
medicines 1──N stock
suppliers 1──N stock
sales 1──N sale_items
medicines 1──N sale_items
users 1──N sales
patients 1──N sales
```

## Isolation multi-tenant

Toutes les tables métier portent une colonne `tenant_id`. Chaque requête backend filtre systématiquement par `tenant_id` (via le middleware d'authentification, qui l'extrait du token JWT de l'utilisateur connecté). Cela garantit qu'une pharmacie ne peut jamais voir les données d'une autre.
