import { useEffect, useState } from 'react';

import { api } from '../api/client.js';

export default function Catalogue() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .getPublicCatalogue()
      .then((data) => setMedicines(data.medicines || []))
      .catch(() => setError("Impossible de charger le catalogue pour le moment."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = medicines.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    (m.category || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl text-pine-900 mb-2">Catalogue</h1>
      <p className="text-ink/60 mb-8">
        Un aperçu de nos produits disponibles. Certains médicaments nécessitent une ordonnance.
      </p>

      <input
        type="text"
        placeholder="Rechercher un médicament ou une catégorie..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border border-line rounded-sm px-4 py-2 text-sm mb-8"
      />

      {loading && <p className="text-ink/50">Chargement du catalogue...</p>}
      {error && <p className="text-alert-low">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <p className="text-ink/50">Aucun médicament ne correspond à votre recherche.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((med) => (
          <div key={med.id} className="card p-5 flex items-start justify-between gap-4">
            <div>
              <p className="font-medium">{med.name}</p>
              <p className="text-sm text-ink/50">{med.dci}</p>
              <div className="flex gap-2 mt-2">
                {med.category && (
                  <span className="text-xs bg-pine-50 text-pine-900 px-2 py-0.5 rounded-sm">
                    {med.category}
                  </span>
                )}
                {med.form && (
                  <span className="text-xs bg-paper border border-line px-2 py-0.5 rounded-sm">
                    {med.form}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="font-display text-pine-900">{med.price} FCFA</p>
              {!!med.requires_prescription && (
                <p className="text-xs text-clay-500 mt-1">Sur ordonnance</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
