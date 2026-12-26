import { getCardTheme } from "@/config/themes";
import { plural } from "@/lib/format";

/** Contenu de la carte dans Google Wallet. */

export type PassBusiness = { name: string; slug: string; stamps_required: number; reward_label: string };
export type PassClient = { id: string; display_name: string; stamps: number };

export const classId = (issuerId: string, slug: string) => `${issuerId}.${slug}`;
export const objectId = (issuerId: string, clientId: string) => `${issuerId}.${clientId}`;

/** Le modèle commun à toutes les cartes d'un café. */
export function buildClass(issuerId: string, business: PassBusiness, siteUrl: string) {
  return {
    id: classId(issuerId, business.slug),
    issuerName: business.name,
    programName: "Carte de fidélité",
    programLogo: { sourceUri: { uri: `${siteUrl}/apple-icon.png` } },
    hexBackgroundColor: getCardTheme(business.slug).card,
    countryCode: "MA",
    reviewStatus: "UNDER_REVIEW",
  };
}

/** La carte d'un client. `code` est null quand sa carte est désactivée. */
export function buildObject(
  issuerId: string,
  business: PassBusiness,
  client: PassClient,
  code: string | null,
  siteUrl: string,
) {
  const stamps = Math.min(client.stamps, business.stamps_required);
  const remaining = business.stamps_required - stamps;
  return {
    id: objectId(issuerId, client.id),
    classId: classId(issuerId, business.slug),
    state: code ? "ACTIVE" : "INACTIVE",
    accountName: client.display_name,
    loyaltyPoints: { label: "Cafés", balance: { string: `${stamps}/${business.stamps_required}` } },
    // L'adresse change avec le compteur : Google recharge donc l'image à chaque café.
    heroImage: {
      sourceUri: { uri: `${siteUrl}/carte-image/${business.slug}/${stamps}-${business.stamps_required}` },
      contentDescription: {
        defaultValue: { language: "fr", value: `${plural(stamps, "café")} sur ${business.stamps_required}` },
      },
    },
    textModulesData: [
      {
        id: "recompense",
        header: "Récompense",
        body:
          remaining === 0
            ? `Prête : ${business.reward_label}. Montre cette carte au comptoir.`
            : `Encore ${plural(remaining, "café")} avant : ${business.reward_label}`,
      },
    ],
    ...(code && {
      accountId: publicCode(code),
      // Le staff scanne ce code : il ouvre la carte avec le bouton « +1 café ».
      barcode: { type: "QR_CODE", value: `${siteUrl}/c/${code}`, alternateText: publicCode(code) },
    }),
  };
}

/** CHS-0012-K7Q2 devient CHS-0012 : la fin du code reste secrète. */
export const publicCode = (code: string) => code.split("-").slice(0, 2).join("-");
