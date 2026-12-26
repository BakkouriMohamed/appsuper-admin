"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-4xl leading-none">Une erreur est survenue</h1>
      <p className="text-muted-foreground">Vérifie ta connexion, puis réessaie.</p>
      <Button onClick={reset}>Réessayer</Button>
    </main>
  );
}
