/** Affiché dès le clic, pendant que les données de la page arrivent. */
export function PageSkeleton() {
  return (
    <div role="status" className="grid gap-6 motion-safe:animate-pulse">
      <span className="sr-only">Chargement…</span>
      <div className="grid gap-2">
        <div className="h-11 w-56 rounded-lg bg-border" />
        <div className="h-5 w-72 max-w-full rounded bg-border" />
      </div>
      <div className="h-56 rounded-panel bg-card" />
      <div className="h-64 rounded-panel bg-card" />
    </div>
  );
}
