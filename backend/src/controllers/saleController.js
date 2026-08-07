import { Sale } from '../models/Sale.js';

export async function listSales(req, res) {
  const sales = Sale.findAllByTenant(req.user.tenant_id);
  res.json({ sales });
}

export async function getTodayStats(req, res) {
  const stats = Sale.findTodayTotal(req.user.tenant_id);
  res.json(stats);
}

export async function createSale(req, res) {
  const { patient_id, payment_method, items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'La vente doit contenir au moins un article.' });
  }
  for (const item of items) {
    if (!item.medicine_id || !item.quantity || Number(item.quantity) <= 0) {
      return res.status(400).json({ error: 'Chaque article doit avoir un médicament et une quantité valide.' });
    }
  }

  try {
    const sale = Sale.create(req.user.tenant_id, req.user.id, { patient_id, payment_method, items });
    res.status(201).json(sale);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
