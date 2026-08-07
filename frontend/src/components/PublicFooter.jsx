import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

export default function PublicFooter() {
  const [tenant, setTenant] = useState(null);

  useEffect(() => {
    api.getPublicTenant().then(setTenant).catch(() => {});
  }, []);

  return (
    <footer className="border-t border-line mt-16">
      <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        <div>
          <p className="font-display text-lg text-pine-900 mb-2">{tenant?.name || 'PharmaPro'}</p>
          <p className="text-ink/60">{tenant?.address || 'Adresse à venir'}</p>
        </div>
        <div>
          <p className="font-medium mb-2">Contact</p>
          <p className="text-ink/60">{tenant?.phone || '—'}</p>
          <p className="text-ink/60">{tenant?.email || '—'}</p>
        </div>
        <div>
          <p className="font-medium mb-2">Horaires</p>
          <p className="text-ink/60">Lun – Sam : 8h00 – 20h00</p>
          <p className="text-ink/60">Dimanche : 9h00 – 13h00</p>
        </div>
      </div>
      <div className="border-t border-line py-5 flex flex-col items-center gap-2 text-xs text-ink/40">
        <p>© {new Date().getFullYear()} {tenant?.name || 'PharmaPro'}</p>
        <div className="flex items-center gap-2">
          <span>Conçu par</span>
          <img src="/branding/ddt-icon.png" alt="Diagne Digital & Tech" className="h-5 w-5 object-contain" />
          <span className="font-medium text-ink/60">Diagne Digital & Tech</span>
        </div>
      </div>
    </footer>
  );
}
