"use client";

import { useActionState, useSyncExternalStore } from "react";
import { BirthdayFields } from "@/components/birthday-fields";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { formatDiscount } from "@/config/birthday";
import type { ActionState } from "@/lib/action-result";
import { needsHomeScreen, requestSubscription, supportsPush } from "@/lib/push/browser";

// Le client peut ignorer la demande du navigateur : sa carte est créée quand même.
const PERMISSION_TIMEOUT_MS = 20_000;

const canAsk = () => supportsPush() && Notification.permission !== "denied";
const noSubscribe = () => () => {};

async function addSubscription(formData: FormData, publicKey: string) {
  try {
    const subscription = await Promise.race([
      requestSubscription(publicKey),
      new Promise<null>((resolve) => setTimeout(resolve, PERMISSION_TIMEOUT_MS, null)),
    ]);
    if (subscription) formData.set("push", JSON.stringify(subscription));
  } catch (error) {
    console.error(error);
  }
}

export function JoinForm({
  cafe,
  pushKey,
  birthdayPercent,
  action,
  colors,
}: {
  cafe: string;
  pushKey: string | null;
  /** Null si le café a coupé l'offre d'anniversaire : la date n'est alors pas demandée. */
  birthdayPercent: number | null;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  colors: { background: string; color: string };
}) {
  const [state, formAction, pending] = useActionState(async (previous: ActionState, formData: FormData) => {
    if (pushKey && formData.get("notifications")) await addSubscription(formData, pushKey);
    return action(previous, formData);
  }, null);
  const canSubscribe = useSyncExternalStore(noSubscribe, canAsk, () => false);
  const isIphone = useSyncExternalStore(noSubscribe, needsHomeScreen, () => false);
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
      {birthdayPercent !== null && (
        <BirthdayFields
          required
          hint={`Reçois ${formatDiscount(birthdayPercent)} sur une boisson le jour de ton anniversaire.`}
        />
      )}
      <label className="flex min-h-11 items-start gap-3 text-sm">
        <input type="checkbox" name="consent" required className="mt-0.5 size-5 shrink-0 accent-primary" />
        <span>
          J&apos;accepte que {cafe} utilise ces informations pour gérer ma carte et m&apos;envoyer ses offres
          sur cette carte.
        </span>
      </label>
      {pushKey && canSubscribe && (
        <label className="flex min-h-11 items-start gap-3 text-sm">
          <input type="checkbox" name="notifications" className="mt-0.5 size-5 shrink-0 accent-primary" />
          <span>
            J&apos;accepte de recevoir les offres de {cafe} en notification sur mon téléphone. Touche ensuite
            «&nbsp;Autoriser&nbsp;».
          </span>
        </label>
      )}
      {pushKey && isIphone && (
        <p className="text-sm text-muted-foreground">
          Sur iPhone, tu actives les notifications juste après, depuis ta carte.
        </p>
      )}
      <FormMessage state={state} />
      <Button type="submit" size="lg" disabled={pending} className="h-13 text-base" style={colors}>
        {pending ? "Création…" : "Créer ma carte"}
      </Button>
    </form>
  );
}
