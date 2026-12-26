"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const EVERY_MS = 4_000;
const STOP_AFTER_MS = 10 * 60_000;

/** Recharge les données tant que la page est à l'écran : le café apparaît sur la carte juste après le scan. */
export function LiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    let visibleSince = Date.now();
    const timer = setInterval(() => {
      if (!document.hidden && Date.now() - visibleSince < STOP_AFTER_MS) router.refresh();
    }, EVERY_MS);
    const onVisible = () => {
      if (document.hidden) return;
      visibleSince = Date.now();
      router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router]);
  return null;
}
