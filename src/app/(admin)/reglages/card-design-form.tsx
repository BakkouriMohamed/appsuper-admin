"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import type { CardDesign } from "@/config/card-designs";
import { updateCardDesign } from "./actions";

type Option = { id: CardDesign; name: string; background: string; preview: React.ReactNode };

/** Le gérant choisit la carte de ses clients, sur des aperçus avec le nom et la récompense de son café. */
export function CardDesignForm({ current, options }: { current: CardDesign; options: Option[] }) {
  const [state, action, pending] = useActionState(updateCardDesign, null);
  return (
    <form action={action} className="grid gap-5">
      <fieldset className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-3">
        <legend className="mb-4 text-sm text-muted-foreground">
          Choisis la carte que tes clients voient sur leur téléphone.
        </legend>
        {options.map(({ id, name, background, preview }) => (
          <label
            key={id}
            className="group grid cursor-pointer grid-rows-[1fr_auto] gap-2 rounded-xl border-2 border-transparent p-1.5 has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <span
              aria-hidden
              inert
              className="grid content-center overflow-hidden rounded-lg p-2 sm:p-4"
              style={{ background }}
            >
              {/* La carte garde sa taille de téléphone, puis elle est réduite. */}
              <span className="mx-auto block w-[358px] [zoom:0.29] sm:[zoom:0.36] lg:[zoom:0.42] xl:[zoom:0.64]">
                {preview}
              </span>
            </span>
            <span className="flex min-h-11 items-center gap-2 px-1 font-medium">
              <input
                // La clé remet le choix enregistré : React vide le formulaire après l'envoi.
                key={current}
                type="radio"
                name="card_design"
                value={id}
                defaultChecked={id === current}
                className="size-5 shrink-0 accent-primary"
              />
              {name}
            </span>
          </label>
        ))}
      </fieldset>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending} className="sm:justify-self-start">
        {pending ? "Enregistrement…" : "Enregistrer la carte"}
      </Button>
    </form>
  );
}
