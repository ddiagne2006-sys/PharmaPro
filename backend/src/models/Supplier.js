import db from '../config/db.js';

export const Supplier = {
  findAllByTenant(tenantId) {
    return db
      .prepare(
        `SELECT id, name, contact_person, phone, email, created_at
         FROM suppliers WHERE tenant_id = ? ORDER BY name ASC`
      )
      .all(tenantId);
  },
  findByIdForTenant(id, tenantId) {
    return db.prepare('SELECT * FROM suppliers WHERE id = ? AND tenant_id = ?').get(id, tenantId);
  },
  create(tenantId, { name, contact_person, phone, email }) {
    const stmt = db.prepare(
      `INSERT INTO suppliers (tenant_id, name, contact_person, phone, email)
       VALUES (?, ?, ?, ?, ?)`
    );
    const result = stmt.run(
      tenantId,
      name,
      contact_person ?? null,
      phone ?? null,
      email ?? null
    );
    return this.findByIdForTenant(result.lastInsertRowid, tenantId);
  },
  update(id, tenantId, fields) {
    const allowed = ['name', 'contact_person', 'phone', 'email'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));
    if (keys.length === 0) return this.findByIdForTenant(id, tenantId);
    const setClause = keys.map((k) => `${k} = ?`).join(', ');
    const values = keys.map((k) => fields[k] ?? null);
    db.prepare(`UPDATE suppliers SET ${setClause} WHERE id = ? AND tenant_id = ?`).run(
      ...values,
      id,
      tenantId
    );
    return this.findByIdForTenant(id, tenantId);
  },
  remove(id, tenantId) {
    const result = db
      .prepare('DELETE FROM suppliers WHERE id = ? AND tenant_id = ?')
      .run(id, tenantId);
    return result.changes > 0;
  },
};
