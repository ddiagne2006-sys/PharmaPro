import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('pharmapro_token'));
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restore() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.me(token);
        setUser(data.user);
        setTenant(data.tenant);
        if (data.tenant?.primary_color) {
          document.documentElement.style.setProperty('--tenant-primary', data.tenant.primary_color);
        }
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    }
    restore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function login(email, password) {
    const data = await api.login(email, password);
    localStorage.setItem('pharmapro_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setTenant(data.tenant);
    if (data.tenant?.primary_color) {
      document.documentElement.style.setProperty('--tenant-primary', data.tenant.primary_color);
    }
    return data;
  }

  function logout() {
    localStorage.removeItem('pharmapro_token');
    setToken(null);
    setUser(null);
    setTenant(null);
  }

  // Recharge les infos de la pharmacie (utile après un changement de logo,
  // de couleur ou de coordonnées dans la page Paramètres)
  async function refreshTenant() {
    if (!token) return;
    const data = await api.me(token);
    setTenant(data.tenant);
    if (data.tenant?.primary_color) {
      document.documentElement.style.setProperty('--tenant-primary', data.tenant.primary_color);
    }
  }

  return (
    <AuthContext.Provider value={{ token, user, tenant, loading, login, logout, refreshTenant }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return ctx;
}
