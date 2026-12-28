import { sendBirthdayOffers } from "@/lib/birthday-offers";

export const maxDuration = 300;

/** Appelée chaque matin par Vercel (vercel.json), qui envoie CRON_SECRET. Personne d'autre ne peut la lancer. */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response(null, { status: 401 });
  }
  return Response.json(await sendBirthdayOffers());
}
