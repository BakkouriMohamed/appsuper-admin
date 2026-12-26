"use client";

import { Gift, Plus } from "lucide-react";
import { useActionState } from "react";
import { addStamp, redeemReward } from "@/app/loyalty-actions";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/action-result";

/** « +1 café » ou « Utiliser la récompense » selon le compteur du client. */
export function LoyaltyButtons({
  clientId,
  cardCode,
  rewardReady,
  rewardLabel,
}: {
  clientId: string;
  cardCode?: string;
  rewardReady: boolean;
  rewardLabel: string;
}) {
  const target = { clientId, cardCode };
  const [state, run, pending] = useActionState(
    (_: ActionState, action: "stamp" | "redeem") =>
      action === "stamp" ? addStamp(target) : redeemReward(target),
    null,
  );

  return (
    <div className="grid gap-3">
      {rewardReady ? (
        <form action={() => run("redeem")}>
          <Button
            type="submit"
            disabled={pending}
            className="h-auto min-h-24 w-full flex-col gap-1 rounded-xl bg-brand-yellow font-heading text-3xl font-normal whitespace-normal text-foreground hover:bg-[#FFC75C]"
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
      <FormMessage state={state} />
    </div>
  );
}
