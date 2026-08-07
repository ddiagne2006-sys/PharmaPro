import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

const EMPTY_FORM = { name: '', contact_person: '', phone: '', email: '' };

export default function Fournisseurs() {
  const { token } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  async function loadSuppliers() {
    setLoading(true);
    try {
      const data = await api.listSuppliers(token);
      setSuppliers(data.suppliers || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSuppliers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  }

  function openEditForm(supplier) {
    setEditingId(supplier.id);
    setForm({
      name: supplier.name || '',
      contact_person: supplier.contact_person || '',
      phone: supplier.phone || '',
      email: supplier.email || '',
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
      setFormError('Le nom du fournisseur est requis.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await api.updateSupplier(token, editingId, form);
      } else {
        await api.createSupplier(token, form);
      }
      closeForm();
      await loadSuppliers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await api.deleteSupplier(token, id);
      await loadSuppliers();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const filtered = suppliers.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl text-pine-900">Fournisseurs</h1>
          <p className="text-sm text-ink/60">{suppliers.length} fournisseur(s)</p>
        </div>
        <button onClick={openAddForm} className="btn-primary text-sm">
          + Ajouter un fournisseur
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
        <div className="card p-8 text-center text-ink/50">Aucun fournisseur pour le moment.</div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-pine-50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Nom</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Téléphone</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-t border-line">
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3 text-ink/60">{s.contact_person || '—'}</td>
                  <td className="px-4 py-3 text-ink/60">{s.phone || '—'}</td>
                  <td className="px-4 py-3 text-ink/60">{s.email || '—'}</td>
                  <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => openEditForm(s)}
                      className="text-pine-700 hover:underline text-xs font-medium"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
                      disabled={deletingId === s.id}
                      className="text-alert-low hover:underline text-xs font-medium disabled:opacity-50"
                    >
                      {deletingId === s.id ? 'Suppression...' : 'Supprimer'}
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
              {editingId ? 'Modifier le fournisseur' : 'Ajouter un fournisseur'}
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

              <Field label="Personne de contact">
                <input
                  type="text"
                  value={form.contact_person}
                  onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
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
                <Field label="Email">
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  />
                </Field>
              </div>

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
