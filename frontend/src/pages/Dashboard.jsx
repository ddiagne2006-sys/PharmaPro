import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

export default function Dashboard() {
  const { user, tenant, token } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [medicineCount, setMedicineCount] = useState(null);
  const [todaySales, setTodaySales] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.listStockAlerts(token), api.listMedicines(token), api.getTodaySales(token)])
      .then(([alertsData, medicinesData, salesData]) => {
        setAlerts(alertsData.alerts || []);
        setMedicineCount((medicinesData.medicines || []).length);
        setTodaySales(salesData);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <h1 className="font-display text-2xl text-pine-900 mb-1">Bonjour, {user?.full_name?.split(' ')[0]}</h1>
      <p className="text-ink/60 mb-8">{tenant?.name} — Vue d'ensemble</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Ventes du jour"
          value={loading ? '…' : `${todaySales?.total ?? 0} FCFA`}
          note={loading ? '' : `${todaySales?.count ?? 0} vente(s) aujourd'hui`}
        />
        <StatCard
          label="Alertes stock"
          value={loading ? '…' : alerts.length}
          note={alerts.length > 0 ? 'Stock bas ou péremption proche' : 'Tout est en ordre'}
          alert={alerts.length > 0}
        />
        <StatCard
          label="Médicaments au catalogue"
          value={loading ? '…' : medicineCount}
          note="Voir le module Médicaments"
        />
      </div>

      {alerts.length > 0 && (
        <div className="card p-6 mb-6">
          <h2 className="font-medium mb-3">Alertes à traiter</h2>
          <ul className="space-y-2">
            {alerts.slice(0, 5).map((a) => (
              <li key={a.id} className="flex items-center justify-between text-sm">
                <span>{a.medicine_name}</span>
                <span className="text-alert-low">
                  {a.quantity <= a.threshold_alert ? `Stock bas (${a.quantity})` : 'Péremption proche'}
                </span>
              </li>
            ))}
          </ul>
          <Link to="/admin/stock" className="text-sm text-pine-900 font-medium hover:underline mt-4 inline-block">
            Voir le stock complet →
          </Link>
        </div>
      )}

      <div className="card p-6">
        <h2 className="font-medium mb-2">Phase 1 à 5 — en place</h2>
        <p className="text-sm text-ink/60">
          Fondations, site public, médicaments et stock sont désormais opérationnels et connectés
          à ta base de données. Les modules restants (Caisse, Fournisseurs, Patients, Rapports...)
          seront développés dans les phases suivantes.
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value, note, alert }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-ink/50">{label}</p>
      <p className={`font-display text-2xl mt-1 ${alert ? 'text-alert-low' : 'text-pine-900'}`}>{value}</p>
      <p className={`text-xs mt-1 ${alert ? 'text-alert-low' : 'text-ink/40'}`}>{note}</p>
    </div>
  );
}
