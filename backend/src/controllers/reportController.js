import db from '../config/db.js';

export async function getReports(req, res) {
  const tenantId = req.user.tenant_id;

  // Chiffre d'affaires et nombre de ventes sur les 30 derniers jours
  const last30Days = db
    .prepare(
      `SELECT COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS count
       FROM sales WHERE tenant_id = ? AND created_at >= datetime('now', '-30 days')`
    )
    .get(tenantId);

  // Chiffre d'affaires du mois en cours
  const thisMonth = db
    .prepare(
      `SELECT COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS count
       FROM sales WHERE tenant_id = ? AND strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')`
    )
    .get(tenantId);

  // Médicaments les plus vendus (30 derniers jours), par quantité
  const topMedicines = db
    .prepare(
      `SELECT medicines.name, SUM(sale_items.quantity) AS total_quantity,
              SUM(sale_items.quantity * sale_items.unit_price) AS total_revenue
       FROM sale_items
       JOIN sales ON sales.id = sale_items.sale_id
       JOIN medicines ON medicines.id = sale_items.medicine_id
       WHERE sales.tenant_id = ? AND sales.created_at >= datetime('now', '-30 days')
       GROUP BY medicines.id
       ORDER BY total_quantity DESC
       LIMIT 5`
    )
    .all(tenantId);

  // Ventes par jour sur les 7 derniers jours (pour un aperçu de tendance)
  const dailySales = db
    .prepare(
      `SELECT date(created_at) AS day, COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS count
       FROM sales
       WHERE tenant_id = ? AND created_at >= datetime('now', '-7 days')
       GROUP BY date(created_at)
       ORDER BY day ASC`
    )
    .all(tenantId);

  // Répartition des modes de paiement (30 derniers jours)
  const paymentBreakdown = db
    .prepare(
      `SELECT payment_method, COUNT(*) AS count, COALESCE(SUM(total), 0) AS revenue
       FROM sales
       WHERE tenant_id = ? AND created_at >= datetime('now', '-30 days')
       GROUP BY payment_method`
    )
    .all(tenantId);

  // Compteurs généraux
  const counts = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM medicines WHERE tenant_id = ?) AS medicines,
        (SELECT COUNT(*) FROM patients WHERE tenant_id = ?) AS patients,
        (SELECT COUNT(*) FROM suppliers WHERE tenant_id = ?) AS suppliers,
        (SELECT COUNT(*) FROM stock WHERE tenant_id = ? AND quantity <= threshold_alert) AS low_stock`
    )
    .get(tenantId, tenantId, tenantId, tenantId);

  res.json({ last30Days, thisMonth, topMedicines, dailySales, paymentBreakdown, counts });
}
