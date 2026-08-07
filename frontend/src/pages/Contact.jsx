import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

export default function Contact() {
  const [tenant, setTenant] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);

  useEffect(() => {
    api.getPublicTenant().then(setTenant).catch(() => {});
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    // L'envoi réel du message (email/notification) sera branché lors d'une
    // phase ultérieure. Pour l'instant, on confirme simplement la réception
    // côté visiteur.
    setSent(true);
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl text-pine-900 mb-2">Contact</h1>
      <p className="text-ink/60 mb-10">
        Une question, une demande d'information ? Écrivez-nous ou appelez-nous directement.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-5">
          <InfoRow label="Adresse" value={tenant?.address || '—'} />
          <InfoRow label="Téléphone" value={tenant?.phone || '—'} />
          <InfoRow label="Email" value={tenant?.email || '—'} />
          <InfoRow label="Horaires" value="Lun – Sam : 8h00 – 20h00 · Dim : 9h00 – 13h00" />
        </div>

        <div className="card p-6">
          {sent ? (
            <div className="text-center py-8">
              <p className="font-display text-lg text-pine-900 mb-2">Message envoyé</p>
              <p className="text-sm text-ink/60">
                Merci, {form.name || 'votre message'} a bien été reçu. Notre équipe vous répondra rapidement.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Téléphone</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full border border-line rounded-sm px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="btn-primary w-full">Envoyer</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-ink/40">{label}</p>
      <p className="text-ink/80">{value}</p>
    </div>
  );
}
