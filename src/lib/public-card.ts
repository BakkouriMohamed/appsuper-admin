import "server-only";
import { cookies } from "next/headers";

/** Le téléphone du client garde le code de sa carte : à la prochaine visite, la plaque l'ouvre directement. */
const cookieName = (slug: string) => `carte_${slug}`;

export async function rememberCard(slug: string, code: string) {
  (await cookies()).set(cookieName(slug), code, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function getRememberedCard(slug: string) {
  return (await cookies()).get(cookieName(slug))?.value;
}
