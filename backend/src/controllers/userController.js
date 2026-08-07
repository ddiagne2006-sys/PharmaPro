import { User } from '../models/User.js';

export async function listUsers(req, res) {
  const users = User.findAllByTenant(req.user.tenant_id);
  res.json({ users });
}

export async function createUser(req, res) {
  const { full_name, email, password, role } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ error: 'Nom, email et mot de passe sont requis.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' });
  }
  const validRoles = ['admin', 'pharmacien', 'caissier'];
  if (role && !validRoles.includes(role)) {
    return res.status(400).json({ error: 'Rôle invalide.' });
  }

  const existing = User.findByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'Un compte existe déjà avec cet email.' });
  }

  const user = User.create({ tenant_id: req.user.tenant_id, full_name, email, password, role });
  res.status(201).json(user);
}

export async function updateUserRole(req, res) {
  const validRoles = ['admin', 'pharmacien', 'caissier'];
  if (!validRoles.includes(req.body.role)) {
    return res.status(400).json({ error: 'Rôle invalide.' });
  }
  const user = User.updateRole(req.params.id, req.user.tenant_id, req.body.role);
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable.' });
  res.json(user);
}

export async function toggleUserActive(req, res) {
  if (Number(req.params.id) === req.user.id) {
    return res.status(400).json({ error: 'Vous ne pouvez pas désactiver votre propre compte.' });
  }
  const user = User.setActive(req.params.id, req.user.tenant_id, req.body.is_active);
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable.' });
  res.json(user);
}

// Un admin peut réinitialiser le mot de passe de n'importe quel compte de sa
// pharmacie, sans avoir besoin de connaître l'ancien (utile en cas d'oubli).
export async function resetUserPassword(req, res) {
  const { new_password } = req.body;
  if (!new_password || new_password.length < 6) {
    return res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 6 caractères.' });
  }
  const user = User.updatePassword(req.params.id, req.user.tenant_id, new_password);
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable.' });
  res.json({ success: true });
}
