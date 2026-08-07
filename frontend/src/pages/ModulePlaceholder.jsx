export default function ModulePlaceholder({ title, phase }) {
  return (
    <div>
      <h1 className="font-display text-2xl text-pine-900 mb-2">{title}</h1>
      <div className="card p-8 text-center text-ink/50">
        <p>Ce module sera développé en <span className="font-medium text-ink/70">{phase}</span>.</p>
        <p className="text-sm mt-1">La navigation, l'authentification et l'accès aux données de cette pharmacie sont déjà fonctionnels.</p>
      </div>
    </div>
  );
}
