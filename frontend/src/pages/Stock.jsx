import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

const EMPTY_FORM = {
  medicine_id: '',
  quantity: '',
  threshold_alert: 10,
  expiry_date: '',
};

export default function Stock() {
  const { token } = useAuth();
  const [stock, setStock] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  async function loadData() {
    setLoading(true);
    try {
      const [stockData, medicinesData] = await Promise.all([
        api.listStock(token),
        api.listMedicines(token),
      ]);
      setStock(stockData.stock || []);
      setMedicines(medicinesData.medicines || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  }

  function openEditForm(entry) {
    setEditingId(entry.id);
    setForm({
      medicine_id: entry.medicine_id,
      quantity: entry.quantity,
      threshold_alert: entry.threshold_alert,
      expiry_date: entry.expiry_date || '',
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
    if (!form.medicine_id) {
      setFormError('Veuillez sélectionner un médicament.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await api.updateStock(token, editingId, form);
      } else {
        await api.createStock(token, form);
      }
      closeForm();
      await loadData();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await api.deleteStock(token, id);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  // Médicaments qui n'ont pas encore de fiche de stock (pour la liste déroulante)
  const medicinesWithoutStock = medicines.filter(
    (m) => editingId || !stock.some((s) => s.medicine_id === m.id)
  );

  function isLowStock(entry) {
    return entry.quantity <= entry.threshold_alert;
  }

  function isExpiringSoon(entry) {
    if (!entry.expiry_date) return false;
    const days = (new Date(entry.expiry_date) - new Date()) / (1000 * 60 * 60 * 24);
    return days <= 60;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl text-pine-900">Stock</h1>
          <p className="text-sm text-ink/60">{stock.length} entrée(s) de stock</p>
        </div>
        <button onClick={openAddForm} className="btn-primary text-sm">
          + Ajouter une entrée
        </button>
      </div>

      {error && (
        <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2 mb-4">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-ink/50">Chargement...</p>
      ) : stock.length === 0 ? (
        <div className="card p-8 text-center text-ink/50">
          Aucune entrée de stock pour le moment. Ajoute un médicament au stock pour commencer.
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-pine-50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Médicament</th>
                <th className="px-4 py-3 font-medium text-right">Quantité</th>
                <th className="px-4 py-3 font-medium text-right">Seuil d'alerte</th>
                <th className="px-4 py-3 font-medium">Péremption</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stock.map((entry) => (
                <tr key={entry.id} className="border-t border-line">
                  <td className="px-4 py-3">
                    <p className="font-medium">{entry.medicine_name}</p>
                    {entry.medicine_category && (
                      <p className="text-xs text-ink/40">{entry.medicine_category}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={isLowStock(entry) ? 'text-alert-low font-medium' : ''}>
                      {entry.quantity}
                    </span>
                    {isLowStock(entry) && (
                      <span className="ml-2 text-xs bg-alert-low/10 text-alert-low px-2 py-0.5 rounded-sm">
                        Stock bas
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-ink/60">{entry.threshold_alert}</td>
                  <td className="px-4 py-3">
                    {entry.expiry_date ? (
                      <span className={isExpiringSoon(entry) ? 'text-clay-500 font-medium' : 'text-ink/60'}>
                        {new Date(entry.expiry_date).toLocaleDateString('fr-FR')}
                        {isExpiringSoon(entry) && (
                          <span className="ml-2 text-xs bg-clay-400/20 text-clay-500 px-2 py-0.5 rounded-sm">
                            Bientôt périmé
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="text-ink/30">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => openEditForm(entry)}
                      className="text-pine-700 hover:underline text-xs font-medium"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      disabled={deletingId === entry.id}
                      className="text-alert-low hover:underline text-xs font-medium disabled:opacity-50"
                    >
                      {deletingId === entry.id ? 'Suppression...' : 'Supprimer'}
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
              {editingId ? "Modifier l'entrée de stock" : 'Ajouter une entrée de stock'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              {formError && (
                <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2">
                  {formError}
                </p>
              )}

              <Field label="Médicament *">
                <select
                  value={form.medicine_id}
                  onChange={(e) => setForm({ ...form, medicine_id: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  required
                  disabled={!!editingId}
                >
                  <option value="">Sélectionner un médicament</option>
                  {medicinesWithoutStock.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                {medicinesWithoutStock.length === 0 && !editingId && (
                  <p className="text-xs text-ink/40 mt-1">
                    Tous les médicaments ont déjà une entrée de stock.
                  </p>
                )}
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Quantité">
                  <input
                    type="number"
                    min="0"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  />
                </Field>
                <Field label="Seuil d'alerte">
                  <input
                    type="number"
                    min="0"
                    value={form.threshold_alert}
                    onChange={(e) => setForm({ ...form, threshold_alert: e.target.value })}
                    className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  />
                </Field>
              </div>

              <Field label="Date de péremption">
                <input
                  type="date"
                  value={form.expiry_date}
                  onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                />
              </Field>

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
