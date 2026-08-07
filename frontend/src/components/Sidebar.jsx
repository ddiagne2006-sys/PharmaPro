import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { API_ORIGIN } from '../api/client.js';
import ChangePasswordModal from './ChangePasswordModal.jsx';

const NAV_ITEMS = [
  { to: '/admin', label: 'Tableau de bord', end: true },
  { to: '/admin/medicaments', label: 'Médicaments' },
  { to: '/admin/stock', label: 'Stock' },
  { to: '/admin/caisse', label: 'Caisse' },
  { to: '/admin/fournisseurs', label: 'Fournisseurs' },
  { to: '/admin/patients', label: 'Patients' },
  { to: '/admin/utilisateurs', label: 'Utilisateurs' },
  { to: '/admin/rapports', label: 'Rapports' },
  { to: '/admin/statistiques', label: 'Statistiques' },
  { to: '/admin/parametres', label: 'Paramètres' },
];

export default function Sidebar() {
  const { user, tenant, logout } = useAuth();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  return (
    <aside className="w-64 shrink-0 border-r border-line bg-white flex flex-col h-screen sticky top-0">
      <div className="px-5 py-5 border-b border-line flex items-center gap-3">
        {tenant?.logo_url ? (
          <img
            src={`${API_ORIGIN}${tenant.logo_url}`}
            alt={tenant.name}
            className="h-9 w-9 object-contain shrink-0"
          />
        ) : null}
        <div>
          <p className="font-display text-lg text-pine-900 leading-tight">{tenant?.name || 'PharmaPro'}</p>
          <p className="text-xs text-ink/50">Portail de gestion</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-4 py-4">
        <p className="text-sm font-medium">{user?.full_name}</p>
        <p className="text-xs text-ink/50 capitalize">{user?.role}</p>
        <button
          onClick={() => setShowPasswordModal(true)}
          className="text-xs text-pine-700 mt-2 hover:underline block"
        >
          Changer mon mot de passe
        </button>
        <button onClick={logout} className="text-xs text-alert-low mt-1 hover:underline">
          Se déconnecter
        </button>
      </div>

      <div className="border-t border-line px-4 py-3 flex items-center gap-2">
        <img src="/branding/ddt-icon.png" alt="Diagne Digital & Tech" className="h-4 w-4 object-contain" />
        <p className="text-[11px] text-ink/40">Conçu par Diagne Digital & Tech</p>
      </div>

      {showPasswordModal && <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />}
    </aside>
  );
}
