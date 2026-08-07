import db from '../config/db.js';

export const Stock = {
  // Jointure avec medicines pour afficher directement le nom du médicament
  findAllByTenant(tenantId) {
    return db
      .prepare(
        `SELECT stock.id, stock.medicine_id, stock.quantity, stock.threshold_alert,
                stock.expiry_date, stock.updated_at,
                medicines.name AS medicine_name, medicines.category AS medicine_category
         FROM stock
         JOIN medicines ON medicines.id = stock.medicine_id
         WHERE stock.tenant_id = ?
         ORDER BY medicines.name ASC`
      )
      .all(tenantId);
  },
  findByIdForTenant(id, tenantId) {
    return db.prepare('SELECT * FROM stock WHERE id = ? AND tenant_id = ?').get(id, tenantId);
  },
  // Alertes : stock sous le seuil défini, ou péremption dans les 60 jours
  findAlertsByTenant(tenantId) {
    return db
      .prepare(
        `SELECT stock.id, stock.quantity, stock.threshold_alert, stock.expiry_date,
                medicines.name AS medicine_name
         FROM stock
         JOIN medicines ON medicines.id = stock.medicine_id
         WHERE stock.tenant_id = ?
           AND (stock.quantity <= stock.threshold_alert
                OR (stock.expiry_date IS NOT NULL AND date(stock.expiry_date) <= date('now', '+60 days')))
         ORDER BY stock.quantity ASC`
      )
      .all(tenantId);
  },
  create(tenantId, { medicine_id, quantity, threshold_alert, expiry_date, supplier_id }) {
    const stmt = db.prepare(
      `INSERT INTO stock (tenant_id, medicine_id, quantity, threshold_alert, expiry_date, supplier_id)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const result = stmt.run(
      tenantId,
      medicine_id,
      Number(quantity) || 0,
      Number(threshold_alert) || 10,
      expiry_date || null,
      supplier_id || null
    );
    return this.findByIdForTenant(result.lastInsertRowid, tenantId);
  },
  update(id, tenantId, fields) {
    const allowed = ['medicine_id', 'quantity', 'threshold_alert', 'expiry_date', 'supplier_id'];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k));
    if (keys.length === 0) return this.findByIdForTenant(id, tenantId);
    const setClause = [...keys.map((k) => `${k} = ?`), 'updated_at = CURRENT_TIMESTAMP'].join(', ');
    const values = keys.map((k) => fields[k]);
    db.prepare(`UPDATE stock SET ${setClause} WHERE id = ? AND tenant_id = ?`).run(
      ...values,
      id,
      tenantId
    );
    return this.findByIdForTenant(id, tenantId);
  },
  remove(id, tenantId) {
    const result = db.prepare('DELETE FROM stock WHERE id = ? AND tenant_id = ?').run(id, tenantId);
    return result.changes > 0;
  },
};
