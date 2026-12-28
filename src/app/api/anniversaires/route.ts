import { isSendingTime } from "@/lib/birthday";
import { sendBirthdayOffers } from "@/lib/birthday-offers";

export const maxDuration = 300;

/**
 * Appelée chaque matin par Vercel (vercel.json). L'adresse est publique, sans mot de passe à régler :
 * un appel de plus ne fait rien hors du matin, et ne prévient jamais deux fois le même client.
 */
export async function POST() {
  if (isSendingTime(new Date())) await sendBirthdayOffers();
  return new Response(null, { status: 204 });
}
