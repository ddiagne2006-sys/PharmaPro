import jwt from 'jsonwebtoken';

/**
 * Vérifie le token JWT et attache l'utilisateur (id, tenant_id, role) à req.user
 * Toutes les routes protégées de l'application admin passent par ce middleware.
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentification requise.' });
  }
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, tenant_id, role, email }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Session invalide ou expirée.' });
  }
}

/**
 * Restreint l'accès à certains rôles (ex: requireRole('admin'))
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Accès refusé : rôle insuffisant." });
    }
    next();
  };
}

/**
 * Protection anti-brute-force sur la connexion : bloque une adresse email
 * après 5 tentatives échouées pendant 15 minutes. Stockage en mémoire —
 * suffisant pour une seule instance de serveur (voir docs/ARCHITECTURE.md
 * pour la mise à l'échelle en production avec plusieurs instances).
 */
const loginAttempts = new Map(); // email -> { count, firstAttempt }
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export function loginRateLimit(req, res, next) {
  const email = (req.body?.email || '').toLowerCase().trim();
  if (!email) return next();

  const record = loginAttempts.get(email);
  const now = Date.now();

  if (record && now - record.firstAttempt < WINDOW_MS) {
    if (record.count >= MAX_ATTEMPTS) {
      const minutesLeft = Math.ceil((WINDOW_MS - (now - record.firstAttempt)) / 60000);
      return res.status(429).json({
        error: `Trop de tentatives de connexion. Réessayez dans ${minutesLeft} minute(s).`,
      });
    }
  } else {
    loginAttempts.set(email, { count: 0, firstAttempt: now });
  }
  next();
}

export function recordFailedLogin(email) {
  const key = (email || '').toLowerCase().trim();
  if (!key) return;
  const record = loginAttempts.get(key) || { count: 0, firstAttempt: Date.now() };
  record.count += 1;
  loginAttempts.set(key, record);
}

export function clearLoginAttempts(email) {
  loginAttempts.delete((email || '').toLowerCase().trim());
}
