"use client";

import { useActionState, useState } from "react";
import { PaletteIcon } from "lucide-react";
import { FormMessage } from "@/components/form-message";
import { LoyaltyCard, type LoyaltyCardData } from "@/components/loyalty-card";
import { Button } from "@/components/ui/button";
import { cardPalette, type CustomColors } from "@/config/card-colors";
import { CARD_DESIGNS, type CardDesign } from "@/config/card-designs";
import { updateCardDesign } from "./actions";
import { CardColorsDialog } from "./card-colors-dialog";

/**
 * Le gérant choisit la carte de ses clients, sur des aperçus avec le nom et la récompense de son café,
 * et change les couleurs de chacune.
 */
export function CardDesignForm({
  current,
  customColors,
  card,
}: {
  current: CardDesign;
  customColors: CustomColors;
  card: LoyaltyCardData;
}) {
  const [state, action, pending] = useActionState(updateCardDesign, null);
  const [editing, setEditing] = useState<CardDesign | null>(null);
  return (
    <>
      <form action={action} className="grid gap-5">
        <fieldset className="grid grid-cols-2 gap-x-2 gap-y-4 sm:gap-x-4 sm:gap-y-6 lg:grid-cols-3">
          <legend className="mb-4 text-sm text-muted-foreground">
            Choisis la carte que tes clients voient sur leur téléphone.
          </legend>
          {CARD_DESIGNS.map(({ id, name }) => (
            <div key={id} className="grid grid-rows-[1fr_auto] gap-2">
              <label className="group grid cursor-pointer grid-rows-[1fr_auto] gap-2 rounded-xl border-2 border-transparent p-1.5 has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                <span
                  aria-hidden
                  inert
                  className="grid content-center overflow-hidden rounded-lg p-2 sm:p-4"
                  style={{ background: cardPalette(id, customColors[id]).page }}
                >
                  {/* La carte garde sa taille de téléphone, puis elle est réduite. */}
                  <span className="mx-auto block w-[358px] [zoom:0.29] sm:[zoom:0.36] lg:[zoom:0.42] xl:[zoom:0.64]">
                    <LoyaltyCard design={id} colors={customColors[id]} card={card} preview />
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
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mx-1.5 h-11 justify-self-start px-3 max-sm:justify-self-stretch"
                aria-label={`Personnaliser la carte « ${name} »`}
                onClick={() => setEditing(id)}
              >
                <PaletteIcon aria-hidden />
                Personnaliser
              </Button>
            </div>
          ))}
        </fieldset>
        <FormMessage state={state} />
        <Button type="submit" disabled={pending} className="sm:justify-self-start">
          {pending ? "Enregistrement…" : "Enregistrer la carte"}
        </Button>
      </form>
      {/* Hors du formulaire : la fenêtre a le sien. */}
      {editing && (
        <CardColorsDialog
          design={editing}
          saved={customColors[editing]}
          card={card}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
