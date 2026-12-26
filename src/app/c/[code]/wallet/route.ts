import { redirect } from "next/navigation";
import { createSaveUrl } from "@/lib/wallet";

/** Bouton « Ajouter à Google Wallet » : prépare la carte, puis ouvre la page d'ajout de Google. */
export async function GET(_: Request, { params }: RouteContext<"/c/[code]/wallet">) {
  const code = decodeURIComponent((await params).code).toUpperCase();
  const url = await createSaveUrl(code).catch((error) => {
    console.error(error);
    return null;
  });
  redirect(url ?? `/c/${encodeURIComponent(code)}?wallet=erreur`);
}
