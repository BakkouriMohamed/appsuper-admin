"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { isSegment } from "@/config/segments";
import { GENERIC_ERROR, type ActionState } from "@/lib/action-result";
import { requireOwner } from "@/lib/auth";
import { getClients } from "@/lib/data";
import { plural } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sendPush } from "@/lib/push";
import { sendNotification } from "@/lib/wallet";

const schema = z.object({
  target: z.string().transform((value, context) => {
    const [type, id] = value.split(":");
    if (type === "segment" && isSegment(id)) return { type, segment: id } as const;
    if (type === "client" && z.guid().safeParse(id).success) return { type, clientId: id } as const;
    context.addIssue({ code: "custom", message: "Choisis un destinataire." });
    return z.NEVER;
  }),
  title: z.string().trim().min(1, "Écris un titre.").max(60, "Le titre est trop long."),
  body: z.string().trim().min(1, "Écris un message.").max(300, "Le message est trop long."),
});

export async function createNotification(_: ActionState, formData: FormData): Promise<ActionState> {
  const { business } = await requireOwner();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { target, title, body } = parsed.data;

  // getClients ne lit que le café connecté : un client d'un autre café ne peut pas être visé.
  const clientIds = (await getClients())
    .filter((client) =>
      target.type === "client" ? client.id === target.clientId : client.segment === target.segment,
    )
    .filter((client) => client.card_code)
    .map((client) => client.id);
  if (clientIds.length === 0) {
    return {
      ok: false,
      message:
        target.type === "client"
          ? "Ce client n'a pas de carte active."
          : "Aucun client avec une carte active dans ce groupe. Choisis un autre groupe.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .insert({
      business_id: business.id,
      target: target.type,
      client_id: target.type === "client" ? target.clientId : null,
      segment: target.type === "segment" ? target.segment : null,
      title,
      body,
      status: "draft",
    })
    .select("id")
    .single();
  if (error) return { ok: false, message: GENERIC_ERROR };

  const admin = createAdminClient();
  const { error: recipientsError } = await admin
    .from("notification_recipients")
    .insert(clientIds.map((clientId) => ({ notification_id: data.id, client_id: clientId })));
  if (recipientsError) {
    await admin.from("notifications").update({ status: "failed" }).eq("id", data.id);
    refresh();
    return { ok: false, message: "L'envoi a échoué. Réessaie." };
  }

  const pushed = await sendPush(clientIds, { id: data.id, title, body });
  // Un client déjà prévenu par son navigateur ne reçoit pas une deuxième notification par Google Wallet.
  const byWallet = await sendNotification({
    id: data.id,
    businessId: business.id,
    clientIds: clientIds.filter((id) => !pushed.has(id)),
    title,
    body,
  });
  const notified = pushed.size + byWallet;
  const { error: updateError } = await admin
    .from("notifications")
    .update({ status: "sent", sent_at: new Date().toISOString(), notified_count: notified })
    .eq("id", data.id);
  if (updateError) console.error(updateError);
  refresh();
  return {
    ok: true,
    message: `Message envoyé sur la carte de ${plural(clientIds.length, "client")}. ${
      notified > 0
        ? `Notification sur le téléphone : ${plural(notified, "client")}.`
        : "Aucune notification sur le téléphone : ces clients le verront en ouvrant leur carte."
    }`,
  };
}
