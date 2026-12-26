const CARD_CODE = /^[A-Z]{2,5}-\d{4,}-[2-9A-HJ-NP-Z]{4}$/;

/** Code de carte contenu dans un QR code : un lien https://<site>/c/<code>, ou le code seul. */
export function parseCardCode(scanned: string): string | null {
  const text = scanned.trim();
  const code = (/\/c\/([^/?#]+)/.exec(text)?.[1] ?? text).toUpperCase();
  return CARD_CODE.test(code) ? code : null;
}
