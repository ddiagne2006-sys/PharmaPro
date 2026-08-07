import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

const PAYMENT_LABELS = {
  especes: 'Espèces',
  mobile_money: 'Mobile Money',
  carte: 'Carte bancaire',
};

export default function Rapports() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getReports(token)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p className="text-ink/50">Chargement des rapports...</p>;
  if (error) return <p className="text-alert-low">{error}</p>;
  if (!data) return null;

  const maxDaily = Math.max(...data.dailySales.map((d) => d.revenue), 1);

  return (
    <div>
      <h1 className="font-display text-2xl text-pine-900 mb-6">Rapports & Statistiques</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Chiffre d'affaires (30 j)" value={`${data.last30Days.revenue} FCFA`} note={`${data.last30Days.count} vente(s)`} />
        <StatCard label="Ce mois-ci" value={`${data.thisMonth.revenue} FCFA`} note={`${data.thisMonth.count} vente(s)`} />
        <StatCard label="Médicaments" value={data.counts.medicines} note="au catalogue" />
        <StatCard label="Stock à surveiller" value={data.counts.low_stock} note="sous le seuil d'alerte" alert={data.counts.low_stock > 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Ventes des 7 derniers jours */}
        <div className="card p-6">
          <h2 className="font-medium mb-4">Ventes des 7 derniers jours</h2>
          {data.dailySales.length === 0 ? (
            <p className="text-sm text-ink/40">Aucune vente sur cette période.</p>
          ) : (
            <div className="space-y-2">
              {data.dailySales.map((d) => (
                <div key={d.day} className="flex items-center gap-3">
                  <span className="text-xs text-ink/50 w-20 shrink-0">
                    {new Date(d.day).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                  </span>
                  <div className="flex-1 bg-paper rounded-sm h-5 overflow-hidden">
                    <div
                      className="bg-pine-500 h-full rounded-sm"
                      style={{ width: `${(d.revenue / maxDaily) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono w-24 text-right shrink-0">{d.revenue} FCFA</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Médicaments les plus vendus */}
        <div className="card p-6">
          <h2 className="font-medium mb-4">Top médicaments (30 j)</h2>
          {data.topMedicines.length === 0 ? (
            <p className="text-sm text-ink/40">Aucune vente enregistrée sur cette période.</p>
          ) : (
            <ul className="space-y-3">
              {data.topMedicines.map((m, i) => (
                <li key={m.name} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="text-ink/30 font-mono text-xs">{i + 1}</span>
                    {m.name}
                  </span>
                  <span className="text-ink/60">
                    {m.total_quantity} unités · <span className="font-mono">{m.total_revenue} FCFA</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Répartition des paiements */}
      <div className="card p-6">
        <h2 className="font-medium mb-4">Modes de paiement (30 j)</h2>
        {data.paymentBreakdown.length === 0 ? (
          <p className="text-sm text-ink/40">Aucune vente enregistrée sur cette période.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {data.paymentBreakdown.map((p) => (
              <div key={p.payment_method} className="border border-line rounded-sm p-4">
                <p className="text-sm text-ink/50">{PAYMENT_LABELS[p.payment_method] || p.payment_method}</p>
                <p className="font-display text-lg text-pine-900">{p.revenue} FCFA</p>
                <p className="text-xs text-ink/40">{p.count} vente(s)</p>
              </div>
            ))}
          </div>
        )}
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
