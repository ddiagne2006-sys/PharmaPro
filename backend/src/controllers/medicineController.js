import { Medicine } from '../models/Medicine.js';
import { parseCSV } from '../utils/csvParser.js';

export async function listMedicines(req, res) {
  const medicines = Medicine.findAllByTenant(req.user.tenant_id);
  res.json({ medicines });
}

export async function getMedicine(req, res) {
  const medicine = Medicine.findByIdForTenant(req.params.id, req.user.tenant_id);
  if (!medicine) return res.status(404).json({ error: 'Médicament introuvable.' });
  res.json(medicine);
}

export async function createMedicine(req, res) {
  const { name, dci, category, form, price, requires_prescription } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Le nom du médicament est requis.' });
  }
  if (price !== undefined && Number(price) < 0) {
    return res.status(400).json({ error: 'Le prix ne peut pas être négatif.' });
  }
  const medicine = Medicine.create(req.user.tenant_id, {
    name: name.trim(),
    dci,
    category,
    form,
    price: Number(price) || 0,
    requires_prescription: !!requires_prescription,
  });
  res.status(201).json(medicine);
}

export async function updateMedicine(req, res) {
  const existing = Medicine.findByIdForTenant(req.params.id, req.user.tenant_id);
  if (!existing) return res.status(404).json({ error: 'Médicament introuvable.' });

  const { name, price } = req.body;
  if (name !== undefined && name.trim() === '') {
    return res.status(400).json({ error: 'Le nom du médicament ne peut pas être vide.' });
  }
  if (price !== undefined && Number(price) < 0) {
    return res.status(400).json({ error: 'Le prix ne peut pas être négatif.' });
  }

  const medicine = Medicine.update(req.params.id, req.user.tenant_id, req.body);
  res.json(medicine);
}

export async function deleteMedicine(req, res) {
  const deleted = Medicine.remove(req.params.id, req.user.tenant_id);
  if (!deleted) return res.status(404).json({ error: 'Médicament introuvable.' });
  res.status(204).send();
}

// Accepte plusieurs variantes de noms de colonnes (français/anglais) pour
// être tolérant vis-à-vis de fichiers Excel préparés par l'utilisateur.
const COLUMN_ALIASES = {
  name: ['nom', 'name', 'médicament', 'medicament'],
  dci: ['dci', 'denomination', 'dénomination'],
  category: ['categorie', 'catégorie', 'category'],
  form: ['forme', 'form'],
  price: ['prix', 'price'],
  requires_prescription: ['ordonnance', 'prescription', 'requires_prescription'],
};

function getField(row, key) {
  for (const alias of COLUMN_ALIASES[key]) {
    if (row[alias] !== undefined) return row[alias];
  }
  return undefined;
}

function parseBoolean(value) {
  if (value === undefined || value === null) return false;
  const normalized = String(value).trim().toLowerCase();
  return ['oui', 'yes', '1', 'true', 'vrai'].includes(normalized);
}

export async function importMedicines(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'Aucun fichier reçu.' });
  }

  let rows;
  const filename = req.file.originalname.toLowerCase();

  try {
    if (filename.endsWith('.csv')) {
      const text = req.file.buffer.toString('utf-8');
      rows = parseCSV(text);
    } else {
      // Fichiers Excel (.xlsx / .xls)
      const XLSX = await import('xlsx');
      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const firstSheet = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheet];
      const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      // Normalise les clés en minuscule pour matcher COLUMN_ALIASES
      rows = rawRows.map((row) => {
        const normalized = {};
        for (const key of Object.keys(row)) {
          normalized[key.trim().toLowerCase()] = row[key];
        }
        return normalized;
      });
    }
  } catch (err) {
    return res.status(400).json({ error: "Impossible de lire le fichier. Vérifie qu'il n'est pas corrompu." });
  }

  if (rows.length === 0) {
    return res.status(400).json({ error: 'Le fichier ne contient aucune ligne à importer.' });
  }

  const tenantId = req.user.tenant_id;
  let created = 0;
  let skipped = 0;
  const errors = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2; // +2 : ligne 1 = en-têtes, index commence à 0
    const name = getField(row, 'name');

    if (!name || String(name).trim() === '') {
      errors.push({ row: rowNumber, reason: 'Nom du médicament manquant.' });
      return;
    }

    const trimmedName = String(name).trim();
    const existing = Medicine.findByNameForTenant(trimmedName, tenantId);
    if (existing) {
      skipped++;
      return;
    }

    const priceRaw = getField(row, 'price');
    const price = priceRaw !== undefined && priceRaw !== '' ? Number(priceRaw) : 0;
    if (Number.isNaN(price) || price < 0) {
      errors.push({ row: rowNumber, reason: `Prix invalide pour "${trimmedName}".` });
      return;
    }

    Medicine.create(tenantId, {
      name: trimmedName,
      dci: getField(row, 'dci') || null,
      category: getField(row, 'category') || null,
      form: getField(row, 'form') || null,
      price,
      requires_prescription: parseBoolean(getField(row, 'requires_prescription')),
    });
    created++;
  });

  res.json({ created, skipped, errors, total: rows.length });
}
