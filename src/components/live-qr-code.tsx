"use client";

import { useEffect, useState } from "react";
import { QrCode } from "@/components/qr-code";
import { QR_RENEW_MS, renewedQrValue } from "@/lib/qr-value";
import { cn } from "@/lib/utils";

/** QR code d'une carte, redessiné toutes les 10 secondes sans réseau. La barre montre le temps restant. */
export function LiveQrCode({ url, label, className }: { url: string; label: string; className?: string }) {
  // 0 au premier affichage : le serveur et le téléphone doivent dessiner le même code.
  const [now, setNow] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), QR_RENEW_MS);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className={cn("grid gap-2", className)}>
      <QrCode value={renewedQrValue(url, now)} label={label} className="w-full" />
      <div aria-hidden className="mx-auto h-1 w-2/3 overflow-hidden rounded-full bg-secondary">
        <div
          key={now}
          className="h-full origin-left animate-qr-countdown rounded-full bg-primary motion-reduce:animate-none"
        />
      </div>
    </div>
  );
}
