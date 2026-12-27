import { createAdminClient } from "@/lib/supabase/admin";
import { getCardTheme } from "@/config/themes";

/** Manifeste de la carte : une fois sur l'écran d'accueil, elle s'ouvre en plein écran sur ce client. */
export async function GET(_: Request, { params }: RouteContext<"/c/[code]/manifeste">) {
  const code = decodeURIComponent((await params).code).toUpperCase();
  // Lecture seule : contrairement à open_card, ouvrir le manifeste ne crée jamais de client.
  const { data: card, error } = await createAdminClient()
    .from("cards")
    .select("code, business:businesses!inner(name, slug)")
    .eq("code", code)
    .maybeSingle();
  if (error) throw error;
  if (!card) return new Response(null, { status: 404 });
  const theme = getCardTheme(card.business.slug);
  const url = `/c/${encodeURIComponent(card.code)}`;
  return Response.json(
    {
      id: url,
      name: card.business.name,
      short_name: card.business.name,
      start_url: url,
      scope: "/",
      display: "standalone",
      background_color: theme.background,
      theme_color: theme.card,
      icons: [{ src: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
