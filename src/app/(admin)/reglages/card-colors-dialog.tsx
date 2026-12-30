"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/components/form-message";
import { LoyaltyCard, type LoyaltyCardData } from "@/components/loyalty-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  cardPalette,
  COLOR_KEYS,
  COLOR_LABELS,
  colorPresets,
  colorProblem,
  defaultColors,
  sameColors,
  type CardColors,
} from "@/config/card-colors";
import { CARD_DESIGNS, type CardDesign } from "@/config/card-designs";
import type { ActionState } from "@/lib/action-result";
import { updateCardColors } from "./actions";

/** Fenêtre « Personnaliser » : les couleurs d'un dessin, avec la carte qui change en direct. */
export function CardColorsDialog({
  design,
  saved,
  card,
  onClose,
}: {
  design: CardDesign;
  saved?: CardColors;
  card: LoyaltyCardData;
  onClose: () => void;
}) {
  const original = defaultColors(design);
  const [colors, setColors] = useState(saved ?? original);
  const [state, action, pending] = useActionState(async (previous: ActionState, formData: FormData) => {
    const result = await updateCardColors(previous, formData);
    if (result?.ok) onClose();
    return result;
  }, null);
  const problem = colorProblem(design, colors);
  const name = CARD_DESIGNS.find(({ id }) => id === design)?.name;
  const choices = [{ name: "D'origine", colors: original }, ...colorPresets(design)];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-4 sm:max-w-3xl sm:p-6">
        <DialogHeader className="pr-10 text-left">
          <DialogTitle>{name}</DialogTitle>
          <DialogDescription>Change les couleurs, la carte se met à jour tout de suite.</DialogDescription>
        </DialogHeader>
        <div className="grid items-start gap-5 sm:grid-cols-[auto_1fr] sm:gap-6">
          <div
            aria-hidden
            inert
            className="sticky top-0 z-10 grid justify-items-center rounded-lg p-3 sm:static sm:p-5"
            style={{ background: cardPalette(design, colors).page }}
          >
            <div className="w-[358px] [zoom:0.5] sm:[zoom:0.8]">
              <LoyaltyCard design={design} colors={colors} card={card} preview />
            </div>
          </div>
          <form action={action} className="grid min-w-0 gap-5">
            <input type="hidden" name="design" value={design} />
            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-medium">Couleurs toutes prêtes</legend>
              <div className="grid grid-cols-4 gap-2">
                {choices.map((choice) => (
                  <button
                    key={choice.name}
                    type="button"
                    aria-pressed={sameColors(choice.colors, colors)}
                    onClick={() => setColors(choice.colors)}
                    className="grid justify-items-center gap-1 rounded-lg border-2 border-transparent p-1 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-secondary"
                  >
                    <span
                      aria-hidden
                      className="flex h-9 w-full items-center justify-center gap-1 rounded-md border"
                      style={{ background: choice.colors.card }}
                    >
                      {[choice.colors.text, choice.colors.coffee, choice.colors.detail].map((color, i) => (
                        <span key={i} className="size-2.5 rounded-full" style={{ background: color }} />
                      ))}
                    </span>
                    {choice.name}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-medium">Tes couleurs</legend>
              <div className="grid grid-cols-2 gap-2">
                {COLOR_KEYS.map((key) => (
                  <label
                    key={key}
                    className="flex min-h-14 cursor-pointer items-center gap-2 rounded-lg border p-2 text-sm leading-tight has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                  >
                    <input
                      type="color"
                      name={key}
                      value={colors[key].toLowerCase()}
                      onChange={(event) => setColors({ ...colors, [key]: event.target.value })}
                      className="size-10 shrink-0 cursor-pointer rounded-md border-0 bg-transparent p-0 outline-none"
                    />
                    {COLOR_LABELS[design][key]}
                  </label>
                ))}
              </div>
            </fieldset>
            <FormMessage state={problem ? { ok: false, message: problem } : state} />
            <Button type="submit" disabled={pending || problem !== null}>
              {pending ? "Enregistrement…" : "Enregistrer les couleurs"}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
