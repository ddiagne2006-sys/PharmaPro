import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

export default function About() {
  const [tenant, setTenant] = useState(null);

  useEffect(() => {
    api.getPublicTenant().then(setTenant).catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl text-pine-900 mb-6">À propos de {tenant?.name || 'notre pharmacie'}</h1>

      <div className="space-y-5 text-ink/70 leading-relaxed">
        <p>
          {tenant?.name || 'Notre pharmacie'} accompagne au quotidien les habitants du quartier
          et des environs, avec une équipe attentive à chaque situation, chaque question et
          chaque besoin.
        </p>
        <p>
          Nous croyons qu'une pharmacie de proximité est bien plus qu'un point de vente de
          médicaments : c'est un lieu d'écoute, de conseil, et de suivi dans la durée, en
          particulier pour les patients suivant un traitement au long cours.
        </p>
        <p>
          Notre équipe se tient à votre disposition pour répondre à vos questions, vous orienter
          vers le bon traitement, et vous accompagner dans la gestion de votre santé et de celle
          de votre famille.
        </p>
      </div>

      <div className="card p-6 mt-10">
        <h2 className="font-display text-lg text-pine-900 mb-3">Nos engagements</h2>
        <ul className="space-y-2 text-sm text-ink/60 list-disc list-inside">
          <li>Des médicaments contrôlés et conformes aux normes en vigueur</li>
          <li>Un accueil respectueux de la confidentialité de chaque patient</li>
          <li>Des conseils clairs, sans jargon inutile</li>
          <li>Une équipe disponible six jours sur sept</li>
        </ul>
      </div>

      <div className="border-t border-line mt-10 pt-8 flex items-center gap-4">
        <img
          src="/branding/ddt-icon.png"
          alt="Diagne Digital & Tech"
          className="h-12 w-12 object-contain shrink-0"
        />
        <div>
          <p className="text-sm text-ink/50">
            Ce logiciel de gestion de pharmacie a été conçu par
          </p>
          <p className="font-display text-pine-900">Diagne Digital & Tech</p>
          <p className="text-xs text-ink/40 mt-0.5">Innover · Créer · Propulser</p>
        </div>
      </div>
    </div>
  );
}
