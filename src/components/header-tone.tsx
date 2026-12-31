"use client";

import { useEffect, useRef } from "react";

/** Hauteur, depuis le haut de l'écran, du milieu de l'en-tête flottant. */
const HEADER_MIDDLE = 40;

/** À poser dans un bloc foncé : l'en-tête flottant devient foncé lui aussi tant qu'il passe au-dessus. */
export function DarkHeaderZone() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const zone = ref.current?.parentElement;
    if (!zone) return;
    const root = document.documentElement;
    const update = () => {
      const { top, bottom } = zone.getBoundingClientRect();
      root.toggleAttribute("data-dark-header", top <= HEADER_MIDDLE && bottom >= HEADER_MIDDLE);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      root.removeAttribute("data-dark-header");
    };
  }, []);

  return <span ref={ref} hidden />;
}
