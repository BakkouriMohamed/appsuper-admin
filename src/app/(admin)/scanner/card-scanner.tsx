"use client";

import { Check, Gift, ScanLine, TriangleAlert } from "lucide-react";
import Link from "next/link";
import QrScanner from "qr-scanner";
import { useEffect, useRef, useState, useTransition } from "react";
import { redeemReward } from "@/app/loyalty-actions";
import { StampDots } from "@/components/stamp-dots";
import { Button } from "@/components/ui/button";
import { GENERIC_ERROR } from "@/lib/action-result";
import { scanCard, type ScanResult } from "./actions";

/** Caméra ouverte jusqu'à une lecture, puis résultat. Un appui relance la caméra : jamais deux cafés d'un coup. */
export function CardScanner() {
  const [result, setResult] = useState<ScanResult | null>(null);
  const [pending, startTransition] = useTransition();

  function handleScan(text: string) {
    navigator.vibrate?.(100);
    startTransition(async () => {
      setResult(await scanCard(text).catch(() => ({ ok: false, message: GENERIC_ERROR })));
    });
  }

  function handleRedeem(card: NonNullable<ScanResult["card"]>) {
    startTransition(async () => {
      const state = await redeemReward({ clientId: card.clientId, cardCode: card.code }).catch(() => null);
      setResult({
        ok: state?.ok ?? false,
        message: state?.message ?? GENERIC_ERROR,
        card: state?.ok ? { ...card, stamps: 0 } : card,
      });
    });
  }

  if (!result) return <Camera onScan={handleScan} checking={pending} />;

  const { ok, message, card } = result;
  const rewardReady = card && card.stamps >= card.required;
  return (
    <section className="mx-auto grid w-full max-w-md gap-5 rounded-3xl border bg-card p-6 text-center">
      <div role="status" className="grid justify-items-center gap-3">
        <span
          className={`flex size-20 items-center justify-center rounded-full ${ok ? "bg-primary text-white" : "bg-[#FBEEDD] text-[#8A440A]"}`}
        >
          {ok ? <Check className="size-10" aria-hidden /> : <TriangleAlert className="size-10" aria-hidden />}
        </span>
        {card && <p className="font-heading text-2xl font-bold">{card.name}</p>}
        <p className={ok ? "text-lg font-semibold text-primary" : "font-medium text-[#8A440A]"}>{message}</p>
      </div>
      {card && (
        <div className="grid justify-items-center gap-3">
          <p className="font-heading text-4xl font-bold">
            {card.stamps} / {card.required}
          </p>
          <StampDots stamps={card.stamps} required={card.required} color="#1F6650" onColor="#FFFFFF" />
        </div>
      )}
      {card && rewardReady && (
        <Button
          onClick={() => handleRedeem(card)}
          disabled={pending}
          className="h-auto min-h-16 bg-brand-yellow text-base font-bold whitespace-normal text-foreground hover:bg-[#E5A52E]"
        >
          <Gift className="size-6" aria-hidden /> Donner la récompense : {card.reward}
        </Button>
      )}
      <Button onClick={() => setResult(null)} disabled={pending} className="h-16 text-lg font-bold">
        <ScanLine className="size-6" aria-hidden /> Client suivant
      </Button>
      {card && (
        <Link href={`/clients/${card.clientId}`} className="py-2 text-sm underline underline-offset-4">
          Voir la fiche
        </Link>
      )}
    </section>
  );
}

function Camera({ onScan, checking }: { onScan: (text: string) => void; checking: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onScanRef = useRef(onScan);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    onScanRef.current = onScan;
  });

  useEffect(() => {
    let done = false;
    const scanner = new QrScanner(
      videoRef.current!,
      ({ data }) => {
        if (done) return;
        done = true;
        scanner.stop();
        onScanRef.current(data);
      },
      { preferredCamera: "environment", returnDetailedScanResult: true, onDecodeError: () => {} },
    );
    scanner.start().catch(() => {
      if (!done) setFailed(true);
    });
    return () => {
      done = true;
      scanner.destroy();
    };
  }, []);

  return (
    <section className="mx-auto grid w-full max-w-md gap-4">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-[#12382D]">
        <video ref={videoRef} muted playsInline className="size-full object-cover" />
        {!failed && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-[16%] rounded-3xl border-4 border-brand-yellow"
          />
        )}
        {(failed || checking) && (
          <div className="absolute inset-0 grid place-content-center gap-4 bg-[#12382D] p-6 text-center text-white">
            {checking ? (
              <p role="status" className="text-lg font-semibold">
                Ajout du café…
              </p>
            ) : (
              <>
                <p role="alert">
                  La caméra ne s&apos;ouvre pas. Autorise la caméra pour ce site dans ton navigateur, puis
                  réessaie.
                </p>
                <Button variant="outline" className="text-foreground" onClick={() => location.reload()}>
                  Réessayer
                </Button>
              </>
            )}
          </div>
        )}
      </div>
      <p className="text-center text-sm text-muted-foreground">
        Le code ne passe pas ?{" "}
        <Link href="/clients" className="font-medium text-foreground underline underline-offset-4">
          Cherche le client par son prénom ou son numéro
        </Link>
      </p>
    </section>
  );
}
