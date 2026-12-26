"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/action-result";

export function JoinForm({
  cafe,
  action,
  colors,
}: {
  cafe: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  colors: { background: string; color: string };
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    // React vide le formulaire après l'envoi : on garde la saisie pour corriger une erreur.
    <form action={formAction} onReset={(event) => event.preventDefault()} className="grid gap-5">
      <Field
        label="Prénom"
        name="first_name"
        autoComplete="given-name"
        autoCapitalize="words"
        maxLength={60}
        required
      />
      <Field
        label="Téléphone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="06 12 34 56 78"
        required
      />
      <label className="flex min-h-11 items-start gap-3 text-sm">
        <input type="checkbox" name="consent" required className="mt-0.5 size-5 shrink-0 accent-primary" />
        <span>
          J&apos;accepte que {cafe} utilise mon prénom et mon numéro pour gérer ma carte et m&apos;envoyer ses
          offres sur cette carte.
        </span>
      </label>
      <FormMessage state={state} />
      <Button type="submit" size="lg" disabled={pending} className="h-13 text-base" style={colors}>
        {pending ? "Création…" : "Créer ma carte"}
      </Button>
    </form>
  );
}
