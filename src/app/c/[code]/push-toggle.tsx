"use client";

import { Bell, Share } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  getBrowserSubscription,
  needsHomeScreen,
  requestSubscription,
  supportsPush,
} from "@/lib/push/browser";
import { getPushState, subscribeToPush, unsubscribeFromPush } from "./push-actions";

type Status = "loading" | "unsupported" | "iphone" | "off" | "blocked" | "on";

async function readStatus(code: string): Promise<Status> {
  if (needsHomeScreen()) return "iphone";
  if (!supportsPush()) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  if (Notification.permission === "default") return "off";
  const subscription = await getBrowserSubscription();
  return subscription && (await getPushState(code, subscription.endpoint)) ? "on" : "off";
}

export function PushToggle({ code, cafe, publicKey }: { code: string; cafe: string; publicKey: string }) {
  const [status, setStatus] = useState<Status>("loading");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    readStatus(code)
      .catch((): Status => "off")
      .then((next) => active && setStatus(next));
    return () => {
      active = false;
    };
  }, [code]);

  async function run(change: () => Promise<Status>) {
    setPending(true);
    setFailed(false);
    try {
      setStatus(await change());
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
    setPending(false);
  }

  const enable = () =>
    run(async () => {
      const subscription = await requestSubscription(publicKey);
      if (!subscription) return Notification.permission === "denied" ? "blocked" : "off";
      if (!(await subscribeToPush(code, subscription))) throw new Error("Abonnement refusé");
      return "on";
    });

  const disable = () =>
    run(async () => {
      const subscription = await getBrowserSubscription();
      // On garde l'abonnement du navigateur : il peut servir à la carte d'un autre café.
      if (subscription) await unsubscribeFromPush(code, subscription.endpoint);
      return "off";
    });

  if (status === "loading") return null;

  return (
    <section className="grid gap-3 rounded-panel bg-white p-5 text-center" aria-live="polite">
      {status === "off" && (
        <>
          <p className="font-medium text-balance">Reçois les offres de {cafe} sur ton téléphone.</p>
          <Button size="lg" onClick={enable} disabled={pending}>
            <Bell aria-hidden />
            {pending ? "Activation…" : "Activer les notifications"}
          </Button>
        </>
      )}
      {status === "on" && (
        <>
          <p className="font-medium">Notifications activées</p>
          <button
            type="button"
            onClick={disable}
            disabled={pending}
            className="py-1 text-sm text-muted-foreground underline underline-offset-4"
          >
            Ne plus recevoir les offres
          </button>
        </>
      )}
      {status === "blocked" && (
        <p className="text-sm">
          Les notifications sont bloquées pour ce site. Autorise-les dans les réglages de ton navigateur, puis
          recharge la page.
        </p>
      )}
      {status === "unsupported" && (
        <p className="text-sm text-balance">
          Pour recevoir les offres de {cafe} sur ton téléphone, ouvre cette carte dans Chrome.
        </p>
      )}
      {status === "iphone" && (
        <>
          <p className="font-medium text-balance">Reçois les offres de {cafe} sur ton iPhone.</p>
          <ol className="grid list-decimal gap-2 pl-5 text-left text-sm">
            <li>
              Touche Partager <Share className="inline size-4 align-text-bottom" aria-hidden />, puis
              «&nbsp;Sur l&apos;écran d&apos;accueil&nbsp;».
            </li>
            <li>Ouvre ta carte depuis l&apos;écran d&apos;accueil.</li>
            <li>Touche «&nbsp;Activer les notifications&nbsp;», puis «&nbsp;Autoriser&nbsp;».</li>
          </ol>
        </>
      )}
      {failed && (
        <p role="alert" className="text-sm text-[#6B4300]">
          Ça n&apos;a pas marché. Réessaie.
        </p>
      )}
    </section>
  );
}
