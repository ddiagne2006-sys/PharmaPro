import { Supplier } from '../models/Supplier.js';

export async function listSuppliers(req, res) {
  const suppliers = Supplier.findAllByTenant(req.user.tenant_id);
  res.json({ suppliers });
}

export async function createSupplier(req, res) {
  const { name } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Le nom du fournisseur est requis.' });
  }
  const supplier = Supplier.create(req.user.tenant_id, { ...req.body, name: name.trim() });
  res.status(201).json(supplier);
}

export async function updateSupplier(req, res) {
  const existing = Supplier.findByIdForTenant(req.params.id, req.user.tenant_id);
  if (!existing) return res.status(404).json({ error: 'Fournisseur introuvable.' });

  const { name } = req.body;
  if (name !== undefined && name.trim() === '') {
    return res.status(400).json({ error: 'Le nom du fournisseur ne peut pas être vide.' });
  }

  const supplier = Supplier.update(req.params.id, req.user.tenant_id, req.body);
  res.json(supplier);
}

export async function deleteSupplier(req, res) {
  const deleted = Supplier.remove(req.params.id, req.user.tenant_id);
  if (!deleted) return res.status(404).json({ error: 'Fournisseur introuvable.' });
  res.status(204).send();
}
