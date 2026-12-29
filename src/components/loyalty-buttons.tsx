"use client";

import { Cake, Gift, Plus } from "lucide-react";
import { useActionState } from "react";
import { addStamp, redeemBirthdayOffer, redeemReward } from "@/app/loyalty-actions";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { formatDiscount } from "@/config/birthday";
import type { ActionState } from "@/lib/action-result";

/** « +1 café » ou « Utiliser la récompense » selon le compteur du client. */
export function LoyaltyButtons({
  clientId,
  cardCode,
  rewardReady,
  rewardLabel,
  birthdayPercent,
}: {
  clientId: string;
  cardCode?: string;
  rewardReady: boolean;
  rewardLabel: string;
  /** Offre d'anniversaire valable aujourd'hui, ou null. */
  birthdayPercent: number | null;
}) {
  const target = { clientId, cardCode };
  const [state, run, pending] = useActionState(
    (_: ActionState, action: "stamp" | "redeem" | "birthday") =>
      action === "stamp"
        ? addStamp(target)
        : action === "redeem"
          ? redeemReward(target)
          : redeemBirthdayOffer(target),
    null,
  );

  return (
    <div className="grid gap-3">
      {rewardReady ? (
        <form action={() => run("redeem")}>
          <Button
            type="submit"
            disabled={pending}
            className="h-auto min-h-24 w-full flex-col gap-1 rounded-xl bg-brand-caramel font-heading text-3xl font-normal whitespace-normal text-foreground hover:bg-[#EDAE5C]"
          >
            <span className="flex items-center gap-2">
              <Gift className="size-7" aria-hidden />
              <span className="pt-[0.15em] leading-none">Utiliser la récompense</span>
            </span>
            <span className="font-sans text-base">{rewardLabel}</span>
          </Button>
        </form>
      ) : (
        <form action={() => run("stamp")}>
          <Button
            type="submit"
            disabled={pending}
            className="h-auto min-h-24 w-full rounded-xl font-heading text-4xl font-normal"
          >
            <Plus className="size-9" strokeWidth={3} aria-hidden />
            <span className="pt-[0.15em] leading-none">1 café</span>
          </Button>
        </form>
      )}
      {birthdayPercent !== null && (
        <form action={() => run("birthday")}>
          <Button
            type="submit"
            variant="outline"
            disabled={pending}
            className="h-auto min-h-16 w-full rounded-xl text-lg whitespace-normal"
          >
            <Cake className="size-6" aria-hidden /> Anniversaire : utiliser {formatDiscount(birthdayPercent)}
          </Button>
        </form>
      )}
      <FormMessage state={state} />
    </div>
  );
}
