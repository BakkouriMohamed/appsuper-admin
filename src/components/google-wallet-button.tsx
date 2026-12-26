import { Wallet } from "lucide-react";

/** Lien simple, sans préchargement : l'ouvrir crée la carte chez Google. */
export function GoogleWalletButton({ code }: { code: string }) {
  return (
    <a
      href={`/c/${encodeURIComponent(code)}/wallet`}
      className="flex h-14 items-center justify-center gap-3 rounded-full bg-[#1F1F1F] px-6 text-base font-medium text-white"
    >
      <Wallet className="size-6" aria-hidden />
      Ajouter à Google Wallet
    </a>
  );
}
