import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

const EMPTY_FORM = {
  name: '',
  dci: '',
  category: '',
  form: '',
  price: '',
  requires_prescription: false,
};

export default function Medicaments() {
  const { token } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deletingId, setDeletingId] = useState(null);

  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState('');

  async function loadMedicines() {
    setLoading(true);
    try {
      const data = await api.listMedicines(token);
      setMedicines(data.medicines || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMedicines();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  }

  function openEditForm(med) {
    setEditingId(med.id);
    setForm({
      name: med.name || '',
      dci: med.dci || '',
      category: med.category || '',
      form: med.form || '',
      price: med.price ?? '',
      requires_prescription: !!med.requires_prescription,
    });
    setFormError('');
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim()) {
      setFormError('Le nom du médicament est requis.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await api.updateMedicine(token, editingId, form);
      } else {
        await api.createMedicine(token, form);
      }
      closeForm();
      await loadMedicines();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await api.deleteMedicine(token, id);
      await loadMedicines();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleImportFile(e) {
    const file = e.target.files[0];
    e.target.value = ''; // permet de resélectionner le même fichier plus tard
    if (!file) return;

    setImportError('');
    setImportResult(null);
    setImporting(true);
    try {
      const result = await api.importMedicines(token, file);
      setImportResult(result);
      await loadMedicines();
    } catch (err) {
      setImportError(err.message);
    } finally {
      setImporting(false);
    }
  }

  const filtered = medicines.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      (m.category || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl text-pine-900">Médicaments</h1>
          <p className="text-sm text-ink/60">{medicines.length} médicament(s) au catalogue</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="border border-line rounded-sm text-sm font-medium hover:bg-paper px-4 py-2 cursor-pointer">
            {importing ? 'Import en cours...' : 'Importer (CSV/Excel)'}
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleImportFile}
              disabled={importing}
              className="hidden"
            />
          </label>
          <button onClick={openAddForm} className="btn-primary text-sm">
            + Ajouter un médicament
          </button>
        </div>
      </div>

      <p className="text-xs text-ink/40 mb-6">
        Colonnes attendues : <strong>nom</strong> (obligatoire), dci, categorie, forme, prix, ordonnance (oui/non).
      </p>

      {importError && (
        <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2 mb-4">
          {importError}
        </p>
      )}

      <input
        type="text"
        placeholder="Rechercher par nom ou catégorie..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border border-line rounded-sm px-4 py-2 text-sm mb-6"
      />

      {error && (
        <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2 mb-4">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-ink/50">Chargement...</p>
      ) : filtered.length === 0 ? (
        <div className="card p-8 text-center text-ink/50">
          Aucun médicament ne correspond à votre recherche.
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-pine-50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Nom</th>
                <th className="px-4 py-3 font-medium">Catégorie</th>
                <th className="px-4 py-3 font-medium">Forme</th>
                <th className="px-4 py-3 font-medium text-right">Prix</th>
                <th className="px-4 py-3 font-medium">Ordonnance</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((med) => (
                <tr key={med.id} className="border-t border-line">
                  <td className="px-4 py-3">
                    <p className="font-medium">{med.name}</p>
                    {med.dci && <p className="text-xs text-ink/40">{med.dci}</p>}
                  </td>
                  <td className="px-4 py-3 text-ink/60">{med.category || '—'}</td>
                  <td className="px-4 py-3 text-ink/60">{med.form || '—'}</td>
                  <td className="px-4 py-3 text-right font-mono">{med.price} FCFA</td>
                  <td className="px-4 py-3">
                    {med.requires_prescription ? (
                      <span className="text-xs bg-clay-400/20 text-clay-500 px-2 py-0.5 rounded-sm">Oui</span>
                    ) : (
                      <span className="text-xs text-ink/40">Non</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => openEditForm(med)}
                      className="text-pine-700 hover:underline text-xs font-medium"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(med.id)}
                      disabled={deletingId === med.id}
                      className="text-alert-low hover:underline text-xs font-medium disabled:opacity-50"
                    >
                      {deletingId === med.id ? 'Suppression...' : 'Supprimer'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-md p-6 w-full max-w-md">
            <h2 className="font-display text-lg text-pine-900 mb-4">
              {editingId ? 'Modifier le médicament' : 'Ajouter un médicament'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              {formError && (
                <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2">
                  {formError}
                </p>
              )}

              <Field label="Nom *">
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  required
                />
              </Field>

              <Field label="Dénomination commune internationale (DCI)">
                <input
                  type="text"
                  value={form.dci}
                  onChange={(e) => setForm({ ...form, dci: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Catégorie">
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  />
                </Field>
                <Field label="Forme">
                  <input
                    type="text"
                    value={form.form}
                    onChange={(e) => setForm({ ...form, form: e.target.value })}
                    placeholder="Comprimé, sirop..."
                    className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  />
                </Field>
              </div>

              <Field label="Prix (FCFA)">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                />
              </Field>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.requires_prescription}
                  onChange={(e) => setForm({ ...form, requires_prescription: e.target.checked })}
                />
                Nécessite une ordonnance
              </label>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Enregistrement...' : editingId ? 'Enregistrer' : 'Ajouter'}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="flex-1 border border-line rounded-sm text-sm font-medium hover:bg-paper"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {importResult && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-md p-6 w-full max-w-sm max-h-[80vh] overflow-y-auto">
            <h2 className="font-display text-lg text-pine-900 mb-4">Résultat de l'import</h2>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between">
                <span>Lignes dans le fichier</span>
                <span className="font-medium">{importResult.total}</span>
              </div>
              <div className="flex justify-between text-pine-700">
                <span>Médicaments ajoutés</span>
                <span className="font-medium">{importResult.created}</span>
              </div>
              <div className="flex justify-between text-ink/50">
                <span>Ignorés (déjà existants)</span>
                <span className="font-medium">{importResult.skipped}</span>
              </div>
              {importResult.errors.length > 0 && (
                <div className="flex justify-between text-alert-low">
                  <span>Erreurs</span>
                  <span className="font-medium">{importResult.errors.length}</span>
                </div>
              )}
            </div>

            {importResult.errors.length > 0 && (
              <div className="border-t border-line pt-3 mb-4">
                <p className="text-xs font-medium text-ink/60 mb-2">Détail des erreurs :</p>
                <ul className="space-y-1 text-xs text-alert-low">
                  {importResult.errors.map((e, i) => (
                    <li key={i}>Ligne {e.row} : {e.reason}</li>
                  ))}
                </ul>
              </div>
            )}

            <button onClick={() => setImportResult(null)} className="btn-primary w-full">
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      {children}
    </div>
  );
}
