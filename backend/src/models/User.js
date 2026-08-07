import db from '../config/db.js';
import bcrypt from 'bcryptjs';

export const User = {
  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },
  findById(id) {
    return db.prepare('SELECT id, tenant_id, full_name, email, role, is_active, created_at FROM users WHERE id = ?').get(id);
  },
  findByIdForTenant(id, tenantId) {
    return db
      .prepare('SELECT id, tenant_id, full_name, email, role, is_active, created_at FROM users WHERE id = ? AND tenant_id = ?')
      .get(id, tenantId);
  },
  findAllByTenant(tenantId) {
    return db
      .prepare('SELECT id, full_name, email, role, is_active, created_at FROM users WHERE tenant_id = ? ORDER BY created_at DESC')
      .all(tenantId);
  },
  create({ tenant_id, full_name, email, password, role }) {
    const password_hash = bcrypt.hashSync(password, 10);
    const stmt = db.prepare(
      `INSERT INTO users (tenant_id, full_name, email, password_hash, role)
       VALUES (?, ?, ?, ?, ?)`
    );
    const result = stmt.run(tenant_id, full_name, email, password_hash, role || 'caissier');
    return this.findById(result.lastInsertRowid);
  },
  setActive(id, tenantId, isActive) {
    db.prepare('UPDATE users SET is_active = ? WHERE id = ? AND tenant_id = ?').run(
      isActive ? 1 : 0,
      id,
      tenantId
    );
    return this.findByIdForTenant(id, tenantId);
  },
  updateRole(id, tenantId, role) {
    db.prepare('UPDATE users SET role = ? WHERE id = ? AND tenant_id = ?').run(role, id, tenantId);
    return this.findByIdForTenant(id, tenantId);
  },
  // Récupère le hash actuel, nécessaire pour vérifier l'ancien mot de passe
  // avant de le changer (findByIdForTenant ne renvoie pas ce champ sensible).
  findWithHash(id, tenantId) {
    return db.prepare('SELECT * FROM users WHERE id = ? AND tenant_id = ?').get(id, tenantId);
  },
  updatePassword(id, tenantId, newPassword) {
    const password_hash = bcrypt.hashSync(newPassword, 10);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ? AND tenant_id = ?').run(
      password_hash,
      id,
      tenantId
    );
    return this.findByIdForTenant(id, tenantId);
  },
  verifyPassword(user, password) {
    return bcrypt.compareSync(password, user.password_hash);
  },
};
