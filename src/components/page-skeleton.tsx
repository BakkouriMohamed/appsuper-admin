/** Affiché dès le clic, pendant que les données de la page arrivent. */
export function PageSkeleton() {
  return (
    <div role="status" className="grid gap-6 motion-safe:animate-pulse">
      <span className="sr-only">Chargement…</span>
      <div className="grid gap-2">
        <div className="h-9 w-56 rounded-lg bg-border" />
        <div className="h-4 w-72 max-w-full rounded bg-border" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div key={key} className="h-24 rounded-xl border bg-card" />
        ))}
      </div>
      <div className="h-64 rounded-xl border bg-card" />
    </div>
  );
}
