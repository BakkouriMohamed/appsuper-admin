import "server-only";

export type WalletNotification = {
  id: string;
  businessId: string;
  target: { type: "client"; clientId: string } | { type: "segment"; segment: string };
  title: string;
  body: string;
};

export type WalletSendResult = { status: "draft" | "sent" | "failed" };

/** Envoi des notifications sur les cartes. La phase 2 ajoutera l'implémentation Google Wallet. */
export interface WalletService {
  sendNotification(notification: WalletNotification): Promise<WalletSendResult>;
}

/** Phase 1 : n'envoie rien, la notification reste en brouillon. */
class FakeWalletService implements WalletService {
  async sendNotification(): Promise<WalletSendResult> {
    return { status: "draft" };
  }
}

export function getWalletService(): WalletService {
  return new FakeWalletService();
}
