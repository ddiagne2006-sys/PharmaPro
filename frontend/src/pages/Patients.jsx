import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

const EMPTY_FORM = { full_name: '', phone: '', date_of_birth: '', notes: '' };

export default function Patients() {
  const { token } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const [viewingPatient, setViewingPatient] = useState(null);
  const [viewingHistory, setViewingHistory] = useState([]);
  const [viewingLoading, setViewingLoading] = useState(false);

  async function loadPatients() {
    setLoading(true);
    try {
      const data = await api.listPatients(token);
      setPatients(data.patients || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  }

  function openEditForm(patient) {
    setEditingId(patient.id);
    setForm({
      full_name: patient.full_name || '',
      phone: patient.phone || '',
      date_of_birth: patient.date_of_birth || '',
      notes: patient.notes || '',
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

  async function openHistory(patient) {
    setViewingPatient(patient);
    setViewingLoading(true);
    try {
      const data = await api.getPatient(token, patient.id);
      setViewingHistory(data.purchase_history || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setViewingLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (!form.full_name.trim()) {
      setFormError('Le nom du patient est requis.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await api.updatePatient(token, editingId, form);
      } else {
        await api.createPatient(token, form);
      }
      closeForm();
      await loadPatients();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await api.deletePatient(token, id);
      await loadPatients();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const filtered = patients.filter((p) => p.full_name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl text-pine-900">Patients</h1>
          <p className="text-sm text-ink/60">{patients.length} patient(s) enregistré(s)</p>
        </div>
        <button onClick={openAddForm} className="btn-primary text-sm">
          + Ajouter un patient
        </button>
      </div>

      <input
        type="text"
        placeholder="Rechercher par nom..."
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
        <div className="card p-8 text-center text-ink/50">Aucun patient pour le moment.</div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-pine-50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Nom</th>
                <th className="px-4 py-3 font-medium">Téléphone</th>
                <th className="px-4 py-3 font-medium">Date de naissance</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="px-4 py-3">
                    <button
                      onClick={() => openHistory(p)}
                      className="font-medium text-pine-900 hover:underline text-left"
                    >
                      {p.full_name}
                    </button>
                    {p.notes && <p className="text-xs text-ink/40 mt-0.5">{p.notes}</p>}
                  </td>
                  <td className="px-4 py-3 text-ink/60">{p.phone || '—'}</td>
                  <td className="px-4 py-3 text-ink/60">
                    {p.date_of_birth ? new Date(p.date_of_birth).toLocaleDateString('fr-FR') : '—'}
                  </td>
                  <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => openEditForm(p)}
                      className="text-pine-700 hover:underline text-xs font-medium"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      disabled={deletingId === p.id}
                      className="text-alert-low hover:underline text-xs font-medium disabled:opacity-50"
                    >
                      {deletingId === p.id ? 'Suppression...' : 'Supprimer'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Formulaire d'ajout/modification */}
      {showForm && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-md p-6 w-full max-w-md">
            <h2 className="font-display text-lg text-pine-900 mb-4">
              {editingId ? 'Modifier le patient' : 'Ajouter un patient'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              {formError && (
                <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2">
                  {formError}
                </p>
              )}

              <Field label="Nom complet *">
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  required
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Téléphone">
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  />
                </Field>
                <Field label="Date de naissance">
                  <input
                    type="date"
                    value={form.date_of_birth}
                    onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
                    className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  />
                </Field>
              </div>

              <Field label="Notes (allergies, traitements en cours...)">
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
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

      {/* Historique d'achats */}
      {viewingPatient && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-md p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
            <h2 className="font-display text-lg text-pine-900 mb-1">{viewingPatient.full_name}</h2>
            <p className="text-sm text-ink/50 mb-4">Historique d'achats</p>

            {viewingLoading ? (
              <p className="text-ink/50 text-sm">Chargement...</p>
            ) : viewingHistory.length === 0 ? (
              <p className="text-ink/50 text-sm">Aucun achat enregistré pour ce patient.</p>
            ) : (
              <ul className="space-y-2 mb-4">
                {viewingHistory.map((sale) => (
                  <li key={sale.id} className="flex justify-between text-sm border-b border-line pb-2">
                    <span>{new Date(sale.created_at).toLocaleDateString('fr-FR')}</span>
                    <span className="font-mono">{sale.total} FCFA</span>
                  </li>
                ))}
              </ul>
            )}

            <button
              onClick={() => setViewingPatient(null)}
              className="w-full border border-line rounded-sm text-sm font-medium hover:bg-paper py-2"
            >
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
