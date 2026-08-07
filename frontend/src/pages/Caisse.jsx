import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

export default function Caisse() {
  const { token, user, tenant } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [stock, setStock] = useState([]);
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState('');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]); // [{ medicine_id, name, price, quantity, available }]
  const [paymentMethod, setPaymentMethod] = useState('especes');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  async function loadData() {
    setLoading(true);
    try {
      const [medicinesData, stockData, patientsData] = await Promise.all([
        api.listMedicines(token),
        api.listStock(token),
        api.listPatients(token),
      ]);
      setMedicines(medicinesData.medicines || []);
      setStock(stockData.stock || []);
      setPatients(patientsData.patients || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function availableFor(medicineId) {
    return stock
      .filter((s) => s.medicine_id === medicineId)
      .reduce((sum, s) => sum + s.quantity, 0);
  }

  function addToCart(medicine) {
    const available = availableFor(medicine.id);
    if (available <= 0) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.medicine_id === medicine.id);
      if (existing) {
        if (existing.quantity >= available) return prev; // ne dépasse pas le stock
        return prev.map((i) =>
          i.medicine_id === medicine.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        { medicine_id: medicine.id, name: medicine.name, price: medicine.price, quantity: 1, available },
      ];
    });
  }

  function updateQuantity(medicineId, quantity) {
    const available = availableFor(medicineId);
    const qty = Math.max(1, Math.min(Number(quantity) || 1, available));
    setCart((prev) => prev.map((i) => (i.medicine_id === medicineId ? { ...i, quantity: qty } : i)));
  }

  function removeFromCart(medicineId) {
    setCart((prev) => prev.filter((i) => i.medicine_id !== medicineId));
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  async function handleValidate() {
    if (cart.length === 0) return;
    setSubmitting(true);
    setError('');
    try {
      const sale = await api.createSale(token, {
        patient_id: patientId || null,
        payment_method: paymentMethod,
        items: cart.map((i) => ({ medicine_id: i.medicine_id, quantity: i.quantity })),
      });
      const patientName = patients.find((p) => String(p.id) === String(patientId))?.full_name || null;
      setReceipt({
        ...sale,
        items: cart,
        payment_method: paymentMethod,
        created_at: new Date().toISOString(),
        patient_name: patientName,
        cashier_name: user?.full_name,
      });
      setCart([]);
      setPatientId('');
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const filtered = medicines.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  const PAYMENT_LABELS = {
    especes: 'Espèces',
    mobile_money: 'Mobile Money',
    carte: 'Carte bancaire',
  };

  if (receipt) {
    const saleDate = new Date(receipt.created_at);
    return (
      <div className="max-w-md mx-auto">
        {/* Vue à l'écran */}
        <div className="card p-6 text-center print:hidden">
          <h1 className="font-display text-xl text-pine-900 mb-1">Vente enregistrée</h1>
          <p className="text-sm text-ink/50 mb-6">Reçu #{receipt.id}</p>

          <div className="text-left space-y-2 mb-4">
            {receipt.items.map((i) => (
              <div key={i.medicine_id} className="flex justify-between text-sm">
                <span>{i.name} × {i.quantity}</span>
                <span>{i.price * i.quantity} FCFA</span>
              </div>
            ))}
          </div>

          <div className="border-t border-line pt-3 flex justify-between font-medium mb-6">
            <span>Total</span>
            <span>{receipt.total} FCFA</span>
          </div>

          <div className="flex gap-3">
            <button onClick={() => window.print()} className="flex-1 border border-line rounded-sm text-sm font-medium hover:bg-paper py-2.5">
              Imprimer le reçu
            </button>
            <button onClick={() => setReceipt(null)} className="btn-primary flex-1">
              Nouvelle vente
            </button>
          </div>
        </div>

        {/* Version imprimable — cachée à l'écran, visible seulement à l'impression */}
        <div id="printable-receipt" className="hidden print:block p-6 max-w-sm mx-auto text-ink">
          <div className="text-center mb-4">
            <p className="font-display text-lg">{tenant?.name || 'PharmaPro'}</p>
            {tenant?.address && <p className="text-xs">{tenant.address}</p>}
            {tenant?.phone && <p className="text-xs">{tenant.phone}</p>}
          </div>

          <div className="border-t border-b border-ink/30 py-2 my-3 text-xs">
            <div className="flex justify-between"><span>Reçu</span><span>#{receipt.id}</span></div>
            <div className="flex justify-between">
              <span>Date</span>
              <span>{saleDate.toLocaleDateString('fr-FR')} {saleDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            {receipt.cashier_name && <div className="flex justify-between"><span>Caissier</span><span>{receipt.cashier_name}</span></div>}
            {receipt.patient_name && <div className="flex justify-between"><span>Patient</span><span>{receipt.patient_name}</span></div>}
          </div>

          <div className="space-y-1 text-sm mb-3">
            {receipt.items.map((i) => (
              <div key={i.medicine_id} className="flex justify-between">
                <span>{i.name} × {i.quantity}</span>
                <span>{i.price * i.quantity} FCFA</span>
              </div>
            ))}
          </div>

          <div className="border-t border-ink/30 pt-2 flex justify-between font-medium text-sm">
            <span>Total</span>
            <span>{receipt.total} FCFA</span>
          </div>
          <div className="flex justify-between text-xs text-ink/60 mt-1">
            <span>Paiement</span>
            <span>{PAYMENT_LABELS[receipt.payment_method] || receipt.payment_method}</span>
          </div>

          <p className="text-center text-xs text-ink/50 mt-6">Merci de votre confiance</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl text-pine-900 mb-6">Caisse</h1>

      {error && (
        <p className="text-sm text-alert-low bg-alert-low/10 border border-alert-low/30 rounded-sm px-3 py-2 mb-4">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des médicaments */}
        <div className="lg:col-span-2">
          <input
            type="text"
            placeholder="Rechercher un médicament..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-line rounded-sm px-4 py-2 text-sm mb-4"
          />

          {loading ? (
            <p className="text-ink/50">Chargement...</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map((med) => {
                const available = availableFor(med.id);
                return (
                  <button
                    key={med.id}
                    onClick={() => addToCart(med)}
                    disabled={available <= 0}
                    className="card p-4 text-left hover:border-pine-300 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <p className="font-medium">{med.name}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-mono text-sm text-pine-900">{med.price} FCFA</span>
                      <span className={`text-xs ${available <= 0 ? 'text-alert-low' : 'text-ink/40'}`}>
                        Stock : {available}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Panier */}
        <div>
          <div className="card p-5 sticky top-20">
            <h2 className="font-medium mb-4">Panier</h2>

            {cart.length === 0 ? (
              <p className="text-sm text-ink/40">Aucun article sélectionné.</p>
            ) : (
              <div className="space-y-3 mb-4">
                {cart.map((item) => (
                  <div key={item.medicine_id} className="text-sm">
                    <div className="flex justify-between items-start">
                      <span className="font-medium">{item.name}</span>
                      <button
                        onClick={() => removeFromCart(item.medicine_id)}
                        className="text-alert-low text-xs hover:underline"
                      >
                        Retirer
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="number"
                        min="1"
                        max={item.available}
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.medicine_id, e.target.value)}
                        className="w-16 border border-line rounded-sm px-2 py-1 text-sm"
                      />
                      <span className="text-ink/50">× {item.price} FCFA</span>
                      <span className="ml-auto font-mono">{item.price * item.quantity} FCFA</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-line pt-3 mb-4 flex justify-between font-medium">
              <span>Total</span>
              <span>{total} FCFA</span>
            </div>

            <label className="block text-sm font-medium mb-1">Patient (optionnel)</label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full border border-line rounded-sm px-3 py-2 text-sm mb-4"
            >
              <option value="">Client de passage</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                </option>
              ))}
            </select>

            <label className="block text-sm font-medium mb-1">Mode de paiement</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full border border-line rounded-sm px-3 py-2 text-sm mb-4"
            >
              <option value="especes">Espèces</option>
              <option value="mobile_money">Mobile Money</option>
              <option value="carte">Carte bancaire</option>
            </select>

            <button
              onClick={handleValidate}
              disabled={cart.length === 0 || submitting}
              className="btn-primary w-full disabled:opacity-50"
            >
              {submitting ? 'Enregistrement...' : 'Valider la vente'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
