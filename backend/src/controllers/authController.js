import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Tenant } from '../models/Tenant.js';
import { recordFailedLogin, clearLoginAttempts } from '../middleware/auth.js';

function signToken(user) {
  return jwt.sign(
    { id: user.id, tenant_id: user.tenant_id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis.' });
  }

  const user = User.findByEmail(email);
  if (!user || !user.is_active) {
    recordFailedLogin(email);
    return res.status(401).json({ error: 'Identifiants incorrects.' });
  }

  const valid = User.verifyPassword(user, password);
  if (!valid) {
    recordFailedLogin(email);
    return res.status(401).json({ error: 'Identifiants incorrects.' });
  }

  clearLoginAttempts(email);
  const tenant = Tenant.findById(user.tenant_id);
  const token = signToken(user);

  res.json({
    token,
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    },
    tenant,
  });
}

export async function me(req, res) {
  const user = User.findById(req.user.id);
  const tenant = Tenant.findById(req.user.tenant_id);
  res.json({ user, tenant });
}

// L'utilisateur change lui-même son mot de passe : il doit prouver qu'il
// connaît l'ancien avant de pouvoir le remplacer.
export async function changeOwnPassword(req, res) {
  const { current_password, new_password } = req.body;

  if (!current_password || !new_password) {
    return res.status(400).json({ error: 'Mot de passe actuel et nouveau mot de passe requis.' });
  }
  if (new_password.length < 6) {
    return res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 6 caractères.' });
  }

  const user = User.findWithHash(req.user.id, req.user.tenant_id);
  if (!user || !User.verifyPassword(user, current_password)) {
    return res.status(401).json({ error: 'Mot de passe actuel incorrect.' });
  }

  User.updatePassword(req.user.id, req.user.tenant_id, new_password);
  res.json({ success: true });
}
