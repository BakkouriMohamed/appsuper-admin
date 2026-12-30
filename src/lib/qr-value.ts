/** Durée d'un QR code à l'écran. */
export const QR_RENEW_MS = 10_000;

/**
 * Le lien de la carte avec un repère qui change à chaque période : le dessin du QR code est donc nouveau.
 * Le repère ne sert qu'au dessin. Un ancien QR code marche toujours, pour ne jamais refuser un client au comptoir.
 */
export function renewedQrValue(url: string, now: number) {
  const tag = (Math.floor(now / QR_RENEW_MS) % 36 ** 2).toString(36).padStart(2, "0");
  return `${url}?r=${tag}`;
}
