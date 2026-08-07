const SERVICES = [
  {
    title: 'Délivrance de médicaments',
    text: 'Médicaments sur ordonnance et en vente libre, avec vérification systématique des interactions.',
  },
  {
    title: 'Conseil pharmaceutique',
    text: 'Un accompagnement personnalisé pour bien comprendre et suivre vos traitements.',
  },
  {
    title: 'Suivi des patients chroniques',
    text: 'Un suivi régulier pour les patients sous traitement au long cours (diabète, hypertension, etc.).',
  },
  {
    title: 'Prise de tension et de glycémie',
    text: 'Des contrôles simples et rapides, réalisés sur place par notre équipe.',
  },
  {
    title: 'Parapharmacie',
    text: 'Produits de soin, d\u2019hygiène et de bien-être sélectionnés avec attention.',
  },
  {
    title: 'Livraison locale',
    text: 'Livraison de vos médicaments à domicile pour les patients qui ne peuvent pas se déplacer.',
  },
];

export default function Services() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl text-pine-900 mb-2">Nos services</h1>
      <p className="text-ink/60 mb-10 max-w-2xl">
        Au-delà de la simple délivrance de médicaments, notre équipe vous accompagne
        au quotidien pour votre santé et celle de vos proches.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {SERVICES.map((s) => (
          <div key={s.title} className="card p-6">
            <h2 className="font-display text-lg text-pine-900 mb-2">{s.title}</h2>
            <p className="text-sm text-ink/60">{s.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
