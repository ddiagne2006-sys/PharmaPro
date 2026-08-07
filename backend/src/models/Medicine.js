import db from '../config/db.js';

export const Medicine = {
  findAllByTenant(tenantId) {
    return db
      .prepare(
        `SELECT id, name, dci, category, form, price, requires_prescription, created_at
         FROM medicines WHERE tenant_id = ? ORDER BY name ASC`
      )
      .all(tenantId);
  },
  findByIdForTenant(id, tenantId) {
    return db
      .prepare('SELECT * FROM medicines WHERE id = ? AND tenant_id = ?')
      .get(id, tenantId);
  },
  // Recherche insensible à la casse, utilisée pour éviter les doublons à l'import
  findByNameForTenant(name, tenantId) {
    return db
      .prepare('SELECT * FROM medicines WHERE tenant_id = ? AND LOWER(name) = LOWER(?)')
      .get(tenantId, name);
  },
  create(tenantId, { name, dci, category, form, price, requires_prescription }) {
    const stmt = db.prepare(
      `INSERT INTO medicines (tenant_id, name, dci, category, form, price, requires_prescription)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const result = stmt.run(
      tenantId,
      name,
      dci || null,
      category || null,
      form || null,
      price || 0,
      requires_prescription ? 1 : 0
    );
    return this.findByIdForTenant(result.lastInsertRowid, tenantId);
  },
  update(id, tenantId, fields) {
    const allowed = ['name', 'dci', 'category', 'form', 'price', 'requires_prescription'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));
    if (keys.length === 0) return this.findByIdForTenant(id, tenantId);
    const setClause = keys.map((k) => `${k} = ?`).join(', ');
    const values = keys.map((k) =>
      k === 'requires_prescription' ? (fields[k] ? 1 : 0) : fields[k]
    );
    db.prepare(`UPDATE medicines SET ${setClause} WHERE id = ? AND tenant_id = ?`).run(
      ...values,
      id,
      tenantId
    );
    return this.findByIdForTenant(id, tenantId);
  },
  remove(id, tenantId) {
    const result = db
      .prepare('DELETE FROM medicines WHERE id = ? AND tenant_id = ?')
      .run(id, tenantId);
    return result.changes > 0;
  },
};
