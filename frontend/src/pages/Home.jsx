import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Home() {
  const [tenant, setTenant] = useState(null);

  useEffect(() => {
    api.getPublicTenant().then(setTenant).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-20 text-center">
        <h1 className="font-display text-4xl md:text-5xl text-pine-900 leading-tight">
          {tenant?.name || 'PharmaPro'}
        </h1>
        <p className="text-ink/60 mt-4 max-w-xl mx-auto">
          Votre pharmacie de confiance. Médicaments, conseils et suivi personnalisé,
          au service de votre santé et de celle de votre famille.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link to="/catalogue" className="btn-primary">Voir le catalogue</Link>
          <Link to="/contact" className="text-sm text-pine-900 font-medium hover:underline">
            Nous contacter →
          </Link>
        </div>
      </section>

      {/* Points forts */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <HighlightCard
            title="Médicaments de qualité"
            text="Un large choix de médicaments, produits de parapharmacie et dispositifs médicaux, contrôlés et garantis."
          />
          <HighlightCard
            title="Conseil pharmaceutique"
            text="Une équipe de professionnels disponible pour vous orienter et répondre à vos questions de santé."
          />
          <HighlightCard
            title="Service rapide"
            text="Un accueil attentif et une prise en charge rapide, sur place ou par téléphone."
          />
        </div>
      </section>

      {/* Bandeau contact */}
      <section className="bg-pine-50 border-y border-line">
        <div className="max-w-5xl mx-auto px-6 py-12 text-center">
          <h2 className="font-display text-2xl text-pine-900 mb-2">Une question sur un traitement ?</h2>
          <p className="text-ink/60 mb-6">Notre équipe est à votre écoute du lundi au samedi.</p>
          <Link to="/contact" className="btn-primary">Contacter la pharmacie</Link>
        </div>
      </section>
    </div>
  );
}

function HighlightCard({ title, text }) {
  return (
    <div className="card p-6">
      <h3 className="font-display text-lg text-pine-900 mb-2">{title}</h3>
      <p className="text-sm text-ink/60">{text}</p>
    </div>
  );
}
