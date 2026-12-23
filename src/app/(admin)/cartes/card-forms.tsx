"use client";

import { Ban } from "lucide-react";
import { useActionState } from "react";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/action-result";
import { disableCard, generateCards } from "./actions";

export function GenerateCardsForm() {
  const [state, action, pending] = useActionState(generateCards, null);
  return (
    <form action={action} className="grid gap-4">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Field
            label="Nombre de cartes"
            name="count"
            type="number"
            min={1}
            max={500}
            defaultValue={50}
            required
          />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Création…" : "Générer"}
        </Button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function DisableCardButton({ code }: { code: string }) {
  const [state, action, pending] = useActionState<ActionState>(() => disableCard(code), null);
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!confirm(`Désactiver la carte ${code} ? Elle ne pourra plus être utilisée.`))
          event.preventDefault();
      }}
    >
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="size-11"
        disabled={pending}
        aria-label={`Désactiver ${code}`}
        title={state && !state.ok ? state.message : "Désactiver"}
      >
        <Ban aria-hidden />
      </Button>
    </form>
  );
}
