import { Patient } from '../models/Patient.js';

export async function listPatients(req, res) {
  const patients = Patient.findAllByTenant(req.user.tenant_id);
  res.json({ patients });
}

export async function getPatient(req, res) {
  const patient = Patient.findByIdForTenant(req.params.id, req.user.tenant_id);
  if (!patient) return res.status(404).json({ error: 'Patient introuvable.' });
  const history = Patient.findPurchaseHistory(req.params.id, req.user.tenant_id);
  res.json({ ...patient, purchase_history: history });
}

export async function createPatient(req, res) {
  const { full_name } = req.body;
  if (!full_name || full_name.trim() === '') {
    return res.status(400).json({ error: 'Le nom du patient est requis.' });
  }
  const patient = Patient.create(req.user.tenant_id, { ...req.body, full_name: full_name.trim() });
  res.status(201).json(patient);
}

export async function updatePatient(req, res) {
  const existing = Patient.findByIdForTenant(req.params.id, req.user.tenant_id);
  if (!existing) return res.status(404).json({ error: 'Patient introuvable.' });

  const { full_name } = req.body;
  if (full_name !== undefined && full_name.trim() === '') {
    return res.status(400).json({ error: 'Le nom du patient ne peut pas être vide.' });
  }

  const patient = Patient.update(req.params.id, req.user.tenant_id, req.body);
  res.json(patient);
}

export async function deletePatient(req, res) {
  const deleted = Patient.remove(req.params.id, req.user.tenant_id);
  if (!deleted) return res.status(404).json({ error: 'Patient introuvable.' });
  res.status(204).send();
}
