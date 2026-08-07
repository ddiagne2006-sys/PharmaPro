import { Tenant } from '../models/Tenant.js';

// Route publique : permet au frontend de charger le nom/logo/couleur
// de la pharmacie active avant même la connexion (site public + écran de login)
export async function getPublicTenantInfo(req, res) {
  const slug = req.params.slug || process.env.DEFAULT_TENANT_SLUG || 'pharmacie-diagne';
  const tenant = Tenant.findBySlug(slug);
  if (!tenant) return res.status(404).json({ error: 'Pharmacie introuvable.' });

  res.json({
    name: tenant.name,
    logo_url: tenant.logo_url,
    address: tenant.address,
    phone: tenant.phone,
    email: tenant.email,
    primary_color: tenant.primary_color,
  });
}

// Route protégée (admin) : met à jour les infos de la pharmacie
export async function updateTenantSettings(req, res) {
  const updated = Tenant.update(req.user.tenant_id, req.body);
  res.json(updated);
}

// Route protégée (admin) : reçoit le fichier logo envoyé depuis la page Paramètres
export async function uploadTenantLogo(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'Aucun fichier reçu.' });
  }
  const logo_url = `/uploads/logos/${req.file.filename}`;
  const updated = Tenant.update(req.user.tenant_id, { logo_url });
  res.json(updated);
}
