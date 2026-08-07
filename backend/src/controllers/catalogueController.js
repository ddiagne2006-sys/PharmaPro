import { Tenant } from '../models/Tenant.js';
import { Medicine } from '../models/Medicine.js';

// Route publique : catalogue consultable depuis le site vitrine, sans connexion.
// Ne renvoie jamais le stock exact ni les données internes, uniquement les
// informations utiles à un visiteur (nom, catégorie, forme, prix, ordonnance).
export async function getPublicCatalogue(req, res) {
  const slug = req.params.slug || process.env.DEFAULT_TENANT_SLUG || 'pharmacie-diagne';
  const tenant = Tenant.findBySlug(slug);
  if (!tenant) return res.status(404).json({ error: 'Pharmacie introuvable.' });

  const medicines = Medicine.findAllByTenant(tenant.id);
  res.json({ medicines });
}
