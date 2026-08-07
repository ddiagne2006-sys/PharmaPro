import db from '../config/db.js';

export const Patient = {
  findAllByTenant(tenantId) {
    return db
      .prepare(
        `SELECT id, full_name, phone, date_of_birth, notes, created_at
         FROM patients WHERE tenant_id = ? ORDER BY full_name ASC`
      )
      .all(tenantId);
  },
  findByIdForTenant(id, tenantId) {
    return db.prepare('SELECT * FROM patients WHERE id = ? AND tenant_id = ?').get(id, tenantId);
  },
  // Historique d'achats du patient (utile pour le suivi des traitements au long cours)
  findPurchaseHistory(id, tenantId) {
    return db
      .prepare(
        `SELECT sales.id, sales.total, sales.created_at
         FROM sales WHERE sales.patient_id = ? AND sales.tenant_id = ?
         ORDER BY sales.created_at DESC`
      )
      .all(id, tenantId);
  },
  create(tenantId, { full_name, phone, date_of_birth, notes }) {
    const stmt = db.prepare(
      `INSERT INTO patients (tenant_id, full_name, phone, date_of_birth, notes)
       VALUES (?, ?, ?, ?, ?)`
    );
    const result = stmt.run(
      tenantId,
      full_name,
      phone ?? null,
      date_of_birth ?? null,
      notes ?? null
    );
    return this.findByIdForTenant(result.lastInsertRowid, tenantId);
  },
  update(id, tenantId, fields) {
    const allowed = ['full_name', 'phone', 'date_of_birth', 'notes'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));
    if (keys.length === 0) return this.findByIdForTenant(id, tenantId);
    const setClause = keys.map((k) => `${k} = ?`).join(', ');
    const values = keys.map((k) => fields[k] ?? null);
    db.prepare(`UPDATE patients SET ${setClause} WHERE id = ? AND tenant_id = ?`).run(
      ...values,
      id,
      tenantId
    );
    return this.findByIdForTenant(id, tenantId);
  },
  remove(id, tenantId) {
    const result = db
      .prepare('DELETE FROM patients WHERE id = ? AND tenant_id = ?')
      .run(id, tenantId);
    return result.changes > 0;
  },
};
