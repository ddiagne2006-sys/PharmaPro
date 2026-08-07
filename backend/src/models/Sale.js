import db from '../config/db.js';

export const Sale = {
  findAllByTenant(tenantId, limit = 50) {
    const sales = db
      .prepare(
        `SELECT sales.id, sales.total, sales.payment_method, sales.created_at,
                users.full_name AS cashier_name, patients.full_name AS patient_name
         FROM sales
         LEFT JOIN users ON users.id = sales.user_id
         LEFT JOIN patients ON patients.id = sales.patient_id
         WHERE sales.tenant_id = ?
         ORDER BY sales.created_at DESC
         LIMIT ?`
      )
      .all(tenantId, limit);

    const itemsStmt = db.prepare(
      `SELECT sale_items.medicine_id, sale_items.quantity, sale_items.unit_price,
              medicines.name AS medicine_name
       FROM sale_items
       JOIN medicines ON medicines.id = sale_items.medicine_id
       WHERE sale_items.sale_id = ?`
    );
    return sales.map((sale) => ({ ...sale, items: itemsStmt.all(sale.id) }));
  },

  findTodayTotal(tenantId) {
    const row = db
      .prepare(
        `SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS count
         FROM sales
         WHERE tenant_id = ? AND date(created_at) = date('now')`
      )
      .get(tenantId);
    return row;
  },

  // Vérifie la disponibilité en stock (toutes entrées confondues pour ce médicament)
  getAvailableQuantity(tenantId, medicineId) {
    const row = db
      .prepare(
        `SELECT COALESCE(SUM(quantity), 0) AS total
         FROM stock WHERE tenant_id = ? AND medicine_id = ?`
      )
      .get(tenantId, medicineId);
    return row.total;
  },

  // Décrémente le stock en priorité sur les lots dont la péremption est la plus proche (FIFO)
  decrementStock(tenantId, medicineId, quantityToRemove) {
    const rows = db
      .prepare(
        `SELECT id, quantity FROM stock
         WHERE tenant_id = ? AND medicine_id = ? AND quantity > 0
         ORDER BY (expiry_date IS NULL), expiry_date ASC`
      )
      .all(tenantId, medicineId);

    let remaining = quantityToRemove;
    const updateStmt = db.prepare(
      `UPDATE stock SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    );
    for (const row of rows) {
      if (remaining <= 0) break;
      const deduction = Math.min(row.quantity, remaining);
      updateStmt.run(row.quantity - deduction, row.id);
      remaining -= deduction;
    }
  },

  // Crée la vente et ses lignes dans une transaction, avec vérification de stock
  create(tenantId, userId, { patient_id, payment_method, items }) {
    if (!items || items.length === 0) {
      throw new Error('La vente doit contenir au moins un article.');
    }

    // Vérification de la disponibilité et récupération des prix avant toute écriture
    const medicineStmt = db.prepare('SELECT id, name, price FROM medicines WHERE id = ? AND tenant_id = ?');
    const preparedItems = items.map((item) => {
      const medicine = medicineStmt.get(item.medicine_id, tenantId);
      if (!medicine) {
        throw new Error(`Médicament introuvable (id ${item.medicine_id}).`);
      }
      const available = this.getAvailableQuantity(tenantId, item.medicine_id);
      if (available < item.quantity) {
        throw new Error(`Stock insuffisant pour ${medicine.name} (disponible : ${available}).`);
      }
      return { ...item, unit_price: medicine.price, name: medicine.name };
    });

    const total = preparedItems.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);

    db.exec('BEGIN');
    try {
      const saleResult = db
        .prepare(
          `INSERT INTO sales (tenant_id, user_id, patient_id, total, payment_method)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(tenantId, userId, patient_id || null, total, payment_method || 'especes');

      const saleId = saleResult.lastInsertRowid;
      const insertItem = db.prepare(
        `INSERT INTO sale_items (sale_id, medicine_id, quantity, unit_price) VALUES (?, ?, ?, ?)`
      );
      for (const item of preparedItems) {
        insertItem.run(saleId, item.medicine_id, item.quantity, item.unit_price);
        this.decrementStock(tenantId, item.medicine_id, item.quantity);
      }

      db.exec('COMMIT');
      return { id: saleId, total, items: preparedItems };
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  },
};
