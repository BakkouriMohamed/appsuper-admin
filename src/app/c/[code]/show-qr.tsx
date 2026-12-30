"use client";

import { QrCode as QrIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { LiveQrCode } from "@/components/live-qr-code";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** Bouton toujours visible en bas de la carte : le QR code en grand, sur un écran blanc qui ne s'éteint pas. */
export function ShowQr({ url, code }: { url: string; code: string }) {
  const [open, setOpen] = useState(false);
  useKeepScreenOn(open);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="fixed inset-x-0 bottom-0 z-30 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <DialogTrigger asChild>
          <Button className="mx-auto flex h-14 w-full max-w-md text-lg shadow-lg">
            <QrIcon className="size-6" aria-hidden /> Montrer mon QR code
          </Button>
        </DialogTrigger>
      </div>
      <DialogContent className="top-0 left-0 h-dvh max-w-none translate-x-0 translate-y-0 content-center justify-items-center gap-6 overflow-y-auto rounded-none! bg-white text-center sm:max-w-none">
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle>Montre ce code au comptoir</DialogTitle>
          <DialogDescription>Il se renouvelle toutes les 10 secondes.</DialogDescription>
        </DialogHeader>
        <LiveQrCode url={url} label="QR code de ta carte en grand" className="w-[min(100%,24rem,65dvh)]" />
        <p className="font-medium">{code}</p>
      </DialogContent>
    </Dialog>
  );
}

/** Garde l'écran allumé quand le téléphone le permet. */
function useKeepScreenOn(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let stopped = false;
    let lock: WakeLockSentinel | undefined;
    const request = async () => {
      if (document.hidden) return;
      // Refusé en économie d'énergie : le QR code marche quand même.
      const next = await navigator.wakeLock.request("screen").catch(() => undefined);
      if (stopped) void next?.release();
      else lock = next;
    };
    void request();
    // Le téléphone libère l'écran quand on change d'application.
    document.addEventListener("visibilitychange", request);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, [active]);
}
