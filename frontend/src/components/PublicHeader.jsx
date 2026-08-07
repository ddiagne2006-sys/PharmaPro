import { Link, NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api, API_ORIGIN } from '../api/client.js';

const NAV_LINKS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/catalogue', label: 'Catalogue' },
  { to: '/services', label: 'Services' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicHeader() {
  const [tenant, setTenant] = useState(null);

  useEffect(() => {
    api.getPublicTenant().then(setTenant).catch(() => {});
  }, []);

  return (
    <header className="border-b border-line bg-white sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          {tenant?.logo_url && (
            <img src={`${API_ORIGIN}${tenant.logo_url}`} alt={tenant.name} className="h-8 w-8 object-contain" />
          )}
          <span className="font-display text-lg text-pine-900">{tenant?.name || 'PharmaPro'}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `text-sm ${isActive ? 'text-pine-900 font-medium' : 'text-ink/60 hover:text-pine-900'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <Link to="/login" className="btn-primary text-sm whitespace-nowrap">
          Espace pharmacien
        </Link>
      </div>

      {/* Navigation mobile simplifiée */}
      <nav className="md:hidden flex items-center gap-4 px-6 pb-3 overflow-x-auto">
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `text-sm whitespace-nowrap ${isActive ? 'text-pine-900 font-medium' : 'text-ink/60'}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
