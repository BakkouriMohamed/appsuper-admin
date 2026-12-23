import { CARD_STATUS } from "@/config/cards";
import { requireOwner } from "@/lib/auth";
import { getCards } from "@/lib/data";
import { siteUrl } from "@/lib/env";

/** Liens à écrire sur les cartes. Séparateur « ; » et BOM pour s'ouvrir directement dans Excel en français. */
export async function GET() {
  const { business } = await requireOwner();
  const cards = await getCards();
  const base = siteUrl();
  const lines = [
    "code;url;statut",
    ...cards.map((card) => {
      const status = CARD_STATUS[card.status as keyof typeof CARD_STATUS].label;
      return `${card.code};${base}/c/${card.code};${status}`;
    }),
  ];
  return new Response(`\uFEFF${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="cartes-${business.slug}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
