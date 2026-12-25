"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyAccess({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }
  return (
    <div className="grid gap-3">
      <p className="rounded-lg bg-secondary p-4 text-sm leading-7 break-words whitespace-pre-line">{text}</p>
      <Button type="button" onClick={copy}>
        {status === "copied" ? "Copié" : "Copier les accès"}
      </Button>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {status === "failed" && "Copie impossible : sélectionne le texte à la main."}
      </p>
    </div>
  );
}
