import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api, API_ORIGIN } from '../api/client.js';

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@pharmacie-diagne.sn');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tenant, setTenant] = useState(null);

  useEffect(() => {
    api.getPublicTenant().then(setTenant).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) navigate('/admin');
  }, [user, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          {tenant?.logo_url && (
            <img
              src={`${API_ORIGIN}${tenant.logo_url}`}
              alt={tenant.name}
              className="h-14 w-14 object-contain mx-auto mb-3"
            />
          )}
          <h1 className="font-display text-2xl text-pine-900">{tenant?.name || 'PharmaPro'}</h1>
          <p className="text-sm text-ink/60 mt-1">Portail de gestion — connexion</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {error && (
            <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2">
              {error}
            </p>
          )}
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-line rounded-sm px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-line rounded-sm px-3 py-2 text-sm"
              required
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
        <p className="text-xs text-ink/40 text-center mt-4">
          Démo : admin@pharmacie-diagne.sn / admin1234
        </p>

        <div className="flex items-center justify-center gap-2 mt-8">
          <img src="/branding/ddt-icon.png" alt="Diagne Digital & Tech" className="h-4 w-4 object-contain" />
          <p className="text-[11px] text-ink/40">Conçu par Diagne Digital & Tech</p>
        </div>
      </div>
    </div>
  );
}
