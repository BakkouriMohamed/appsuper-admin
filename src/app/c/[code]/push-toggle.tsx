"use client";

import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getPushState, subscribeToPush, unsubscribeFromPush } from "./push-actions";

type Status = "loading" | "unsupported" | "iphone" | "off" | "blocked" | "on";

/** Le navigateur attend la clé en octets, pas en texte. */
function toBytes(base64Url: string) {
  const binary = atob(base64Url.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function readStatus(code: string): Promise<Status> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    // Sur iPhone, les notifications marchent seulement depuis l'écran d'accueil.
    return /iPhone|iPad|iPod/.test(navigator.userAgent) ? "iphone" : "unsupported";
  }
  if (Notification.permission === "denied") return "blocked";
  if (Notification.permission === "default") return "off";
  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager.getSubscription();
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
      // La demande d'autorisation doit suivre directement le clic.
      const permission = await Notification.requestPermission();
      if (permission === "denied") return "blocked";
      if (permission !== "granted") return "off";
      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: toBytes(publicKey),
      });
      if (!(await subscribeToPush(code, subscription.toJSON()))) throw new Error("Abonnement refusé");
      return "on";
    });

  const disable = () =>
    run(async () => {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();
      // On garde l'abonnement du navigateur : il peut servir à la carte d'un autre café.
      if (subscription) await unsubscribeFromPush(code, subscription.endpoint);
      return "off";
    });

  if (status === "loading" || status === "unsupported") return null;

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
      {status === "iphone" && (
        <p className="text-sm text-balance">
          Pour recevoir les offres de {cafe} : touche Partager, puis «&nbsp;Sur l&apos;écran
          d&apos;accueil&nbsp;». Ouvre ensuite ta carte depuis l&apos;écran d&apos;accueil et active les
          notifications.
        </p>
      )}
      {failed && (
        <p role="alert" className="text-sm text-[#6B4300]">
          Ça n&apos;a pas marché. Réessaie.
        </p>
      )}
    </section>
  );
}
