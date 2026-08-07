import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

const EMPTY_FORM = { full_name: '', email: '', password: '', role: 'caissier' };

const ROLE_LABELS = {
  admin: 'Administrateur',
  pharmacien: 'Pharmacien',
  caissier: 'Caissier',
};

export default function Utilisateurs() {
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [resettingUser, setResettingUser] = useState(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSaving, setResetSaving] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  async function loadUsers() {
    setLoading(true);
    try {
      const data = await api.listUsers(token);
      setUsers(data.users || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAddForm() {
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (!form.full_name.trim() || !form.email.trim() || !form.password) {
      setFormError('Nom, email et mot de passe sont requis.');
      return;
    }
    if (form.password.length < 6) {
      setFormError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    setSaving(true);
    try {
      await api.createUser(token, form);
      setShowForm(false);
      setForm(EMPTY_FORM);
      await loadUsers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(u) {
    setBusyId(u.id);
    try {
      await api.toggleUserActive(token, u.id, !u.is_active);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRoleChange(u, role) {
    setBusyId(u.id);
    try {
      await api.updateUserRole(token, u.id, role);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function openResetPassword(u) {
    setResettingUser(u);
    setResetPassword('');
    setResetError('');
    setResetSuccess(false);
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setResetError('');
    if (resetPassword.length < 6) {
      setResetError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    setResetSaving(true);
    try {
      await api.resetUserPassword(token, resettingUser.id, resetPassword);
      setResetSuccess(true);
    } catch (err) {
      setResetError(err.message);
    } finally {
      setResetSaving(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl text-pine-900">Utilisateurs</h1>
          <p className="text-sm text-ink/60">{users.length} compte(s) — Pharmacie Diagne</p>
        </div>
        <button onClick={openAddForm} className="btn-primary text-sm">
          + Ajouter un utilisateur
        </button>
      </div>

      {error && (
        <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2 mb-4">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-ink/50">Chargement...</p>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-pine-50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Nom</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Rôle</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-line">
                  <td className="px-4 py-3 font-medium">
                    {u.full_name}
                    {u.id === currentUser?.id && <span className="text-xs text-ink/40 ml-2">(vous)</span>}
                  </td>
                  <td className="px-4 py-3 text-ink/60">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u, e.target.value)}
                      disabled={busyId === u.id || u.id === currentUser?.id}
                      className="border border-line rounded-sm px-2 py-1 text-xs"
                    >
                      {Object.entries(ROLE_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    {u.is_active ? (
                      <span className="text-xs bg-pine-50 text-pine-900 px-2 py-0.5 rounded-sm">Actif</span>
                    ) : (
                      <span className="text-xs bg-alert-low/10 text-alert-low px-2 py-0.5 rounded-sm">Inactif</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => openResetPassword(u)}
                      className="text-xs font-medium text-pine-700 hover:underline"
                    >
                      Mot de passe
                    </button>
                    <button
                      onClick={() => handleToggleActive(u)}
                      disabled={busyId === u.id || u.id === currentUser?.id}
                      className="text-xs font-medium text-pine-700 hover:underline disabled:opacity-40"
                    >
                      {u.is_active ? 'Désactiver' : 'Réactiver'}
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
            <h2 className="font-display text-lg text-pine-900 mb-4">Ajouter un utilisateur</h2>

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
              <Field label="Email *">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  required
                />
              </Field>
              <Field label="Mot de passe * (min. 6 caractères)">
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                  required
                />
              </Field>
              <Field label="Rôle">
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                >
                  {Object.entries(ROLE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Création...' : 'Créer le compte'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-line rounded-sm text-sm font-medium hover:bg-paper"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {resettingUser && (
        <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-md p-6 w-full max-w-sm">
            <h2 className="font-display text-lg text-pine-900 mb-1">Réinitialiser le mot de passe</h2>
            <p className="text-sm text-ink/50 mb-4">{resettingUser.full_name}</p>

            {resetSuccess ? (
              <div className="text-center py-2">
                <p className="text-sm text-pine-900 mb-4">Mot de passe réinitialisé avec succès.</p>
                <button onClick={() => setResettingUser(null)} className="btn-primary w-full">Fermer</button>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-3">
                {resetError && (
                  <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2">
                    {resetError}
                  </p>
                )}
                <Field label="Nouveau mot de passe (min. 6 caractères)">
                  <input
                    type="password"
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                    required
                  />
                </Field>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={resetSaving} className="btn-primary flex-1">
                    {resetSaving ? 'Enregistrement...' : 'Réinitialiser'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResettingUser(null)}
                    className="flex-1 border border-line rounded-sm text-sm font-medium hover:bg-paper"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}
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
