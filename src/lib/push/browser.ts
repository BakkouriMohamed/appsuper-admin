// Côté navigateur : à importer seulement depuis des composants client.

export const supportsPush = () =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** Sur iPhone, Apple réserve les notifications aux pages ajoutées à l'écran d'accueil. */
export const needsHomeScreen = () => !supportsPush() && /iPhone|iPad|iPod/.test(navigator.userAgent);

export async function getBrowserSubscription() {
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ?? null;
}

/** Le navigateur attend la clé en octets, pas en texte. */
function toBytes(base64Url: string) {
  const binary = atob(base64Url.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

/**
 * Demande l'autorisation, puis abonne ce téléphone. À appeler directement après un clic.
 * Renvoie l'abonnement à enregistrer sur le serveur, ou null si le client n'a pas autorisé.
 */
export async function requestSubscription(publicKey: string): Promise<PushSubscriptionJSON | null> {
  if ((await Notification.requestPermission()) !== "granted") return null;
  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: toBytes(publicKey),
  });
  return subscription.toJSON();
}
