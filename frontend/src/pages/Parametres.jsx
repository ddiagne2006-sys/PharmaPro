import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api, API_ORIGIN } from '../api/client.js';

export default function Parametres() {
  const { token, tenant, refreshTenant } = useAuth();
  const [form, setForm] = useState({
    name: tenant?.name || '',
    address: tenant?.address || '',
    phone: tenant?.phone || '',
    email: tenant?.email || '',
    primary_color: tenant?.primary_color || '#0F6E5C',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoError, setLogoError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      await api.updateTenantSettings(token, form);
      document.documentElement.style.setProperty('--tenant-primary', form.primary_color);
      await refreshTenant();
      setMessage('Paramètres enregistrés.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleLogoSelect(e) {
    const file = e.target.files[0];
    setLogoError('');
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Le fichier ne doit pas dépasser 2 Mo.');
      return;
    }
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  async function handleLogoUpload() {
    if (!logoFile) return;
    setLogoError('');
    setUploadingLogo(true);
    try {
      await api.uploadTenantLogo(token, logoFile);
      await refreshTenant();
      setLogoFile(null);
      setLogoPreview(null);
    } catch (err) {
      setLogoError(err.message);
    } finally {
      setUploadingLogo(false);
    }
  }

  const currentLogoUrl = tenant?.logo_url ? `${API_ORIGIN}${tenant.logo_url}` : null;

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-2xl text-pine-900 mb-6">Paramètres de la pharmacie</h1>

      {/* Logo */}
      <div className="card p-6 mb-6">
        <h2 className="font-medium mb-4">Logo de la pharmacie</h2>

        {logoError && (
          <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2 mb-4">
            {logoError}
          </p>
        )}

        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-md border border-line bg-paper flex items-center justify-center overflow-hidden shrink-0">
            {logoPreview ? (
              <img src={logoPreview} alt="Aperçu du logo" className="w-full h-full object-contain" />
            ) : currentLogoUrl ? (
              <img src={currentLogoUrl} alt="Logo actuel" className="w-full h-full object-contain" />
            ) : (
              <span className="text-xs text-ink/30 text-center px-2">Aucun logo</span>
            )}
          </div>

          <div className="flex-1">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleLogoSelect}
              className="text-sm w-full"
            />
            <p className="text-xs text-ink/40 mt-1">PNG, JPG, WEBP ou SVG — 2 Mo maximum.</p>

            {logoFile && (
              <button
                onClick={handleLogoUpload}
                disabled={uploadingLogo}
                className="btn-primary text-sm mt-3"
              >
                {uploadingLogo ? 'Envoi en cours...' : 'Enregistrer ce logo'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Autres informations */}
      <div className="card p-6">
        {message && (
          <p className="text-sm text-pine-900 bg-pine-50 border border-pine-100 rounded-sm px-3 py-2 mb-4">
            {message}
          </p>
        )}
        {error && (
          <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Nom de la pharmacie">
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-line rounded-sm px-3 py-2 text-sm"
            />
          </Field>

          <Field label="Adresse">
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full border border-line rounded-sm px-3 py-2 text-sm"
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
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

          <Field label="Couleur principale">
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={form.primary_color}
                onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                className="w-12 h-10 border border-line rounded-sm cursor-pointer"
              />
              <span className="text-sm text-ink/50 font-mono">{form.primary_color}</span>
            </div>
          </Field>

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </button>
        </form>
      </div>

      <p className="text-xs text-ink/40 mt-4">
        C'est ici que tu personnalises PharmaPro pour cette pharmacie — logo, nom, couleur,
        coordonnées — sans toucher au code.
      </p>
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
