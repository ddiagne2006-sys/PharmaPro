import { Stock } from '../models/Stock.js';
import { Medicine } from '../models/Medicine.js';

export async function listStock(req, res) {
  const stock = Stock.findAllByTenant(req.user.tenant_id);
  res.json({ stock });
}

export async function listAlerts(req, res) {
  const alerts = Stock.findAlertsByTenant(req.user.tenant_id);
  res.json({ alerts });
}

export async function createStock(req, res) {
  const { medicine_id, quantity, threshold_alert, expiry_date } = req.body;

  if (!medicine_id) {
    return res.status(400).json({ error: 'Un médicament doit être sélectionné.' });
  }
  const medicine = Medicine.findByIdForTenant(medicine_id, req.user.tenant_id);
  if (!medicine) {
    return res.status(404).json({ error: 'Médicament introuvable pour cette pharmacie.' });
  }
  if (quantity !== undefined && Number(quantity) < 0) {
    return res.status(400).json({ error: 'La quantité ne peut pas être négative.' });
  }

  const entry = Stock.create(req.user.tenant_id, req.body);
  res.status(201).json(entry);
}

export async function updateStock(req, res) {
  const existing = Stock.findByIdForTenant(req.params.id, req.user.tenant_id);
  if (!existing) return res.status(404).json({ error: 'Entrée de stock introuvable.' });

  const { quantity } = req.body;
  if (quantity !== undefined && Number(quantity) < 0) {
    return res.status(400).json({ error: 'La quantité ne peut pas être négative.' });
  }

  const entry = Stock.update(req.params.id, req.user.tenant_id, req.body);
  res.json(entry);
}

export async function deleteStock(req, res) {
  const deleted = Stock.remove(req.params.id, req.user.tenant_id);
  if (!deleted) return res.status(404).json({ error: 'Entrée de stock introuvable.' });
  res.status(204).send();
}
