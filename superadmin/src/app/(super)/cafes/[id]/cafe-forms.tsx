"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { PasswordField } from "@/components/password-field";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/action-result";
import { addOwner, resetOwnerPassword, setSuspended } from "../actions";

export function AddOwnerForm({ cafeId }: { cafeId: string }) {
  const [state, action, pending] = useActionState(addOwner.bind(null, cafeId), null);
  return (
    <details>
      <summary className="cursor-pointer py-2 font-medium">Ajouter un gérant</summary>
      <form action={action} className="grid gap-4 pt-3">
        <Field label="Email" name="email" type="email" autoComplete="off" required />
        <PasswordField />
        <FormMessage state={state} />
        <Button type="submit" disabled={pending}>
          {pending ? "Création…" : "Ajouter ce gérant"}
        </Button>
      </form>
    </details>
  );
}

export function ResetPasswordForm({
  cafeId,
  userId,
  email,
}: {
  cafeId: string;
  userId: string;
  email: string;
}) {
  const [state, action, pending] = useActionState(resetOwnerPassword.bind(null, { cafeId, userId }), null);
  return (
    <details>
      <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-x-4">
        <span className="min-w-0 truncate font-medium">{email}</span>
        <span className="text-sm text-muted-foreground underline underline-offset-4">
          Changer le mot de passe
        </span>
      </summary>
      <form action={action} className="grid gap-4 pt-3">
        <PasswordField label="Nouveau mot de passe" />
        <FormMessage state={state} />
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer le mot de passe"}
        </Button>
      </form>
    </details>
  );
}

export function SuspendButton({
  cafeId,
  name,
  suspended,
}: {
  cafeId: string;
  name: string;
  suspended: boolean;
}) {
  const [state, action, pending] = useActionState<ActionState>(() => setSuspended(cafeId, !suspended), null);
  return (
    <form
      action={action}
      className="grid gap-4"
      onSubmit={(event) => {
        if (!suspended && !confirm(`Suspendre ${name} ? Son équipe n'aura plus accès au site.`)) {
          event.preventDefault();
        }
      }}
    >
      <FormMessage state={state} />
      <Button type="submit" variant={suspended ? "default" : "destructive"} disabled={pending}>
        {suspended ? "Réactiver le café" : "Suspendre le café"}
      </Button>
    </form>
  );
}
