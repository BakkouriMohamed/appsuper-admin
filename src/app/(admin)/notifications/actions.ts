"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { isSegment } from "@/config/segments";
import { GENERIC_ERROR, type ActionState } from "@/lib/action-result";
import { requireOwner } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getWalletService } from "@/lib/wallet";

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

  const { status } = await getWalletService().sendNotification({
    id: data.id,
    businessId: business.id,
    target,
    title,
    body,
  });
  if (status !== "draft") {
    const { error: updateError } = await createAdminClient()
      .from("notifications")
      .update({ status, sent_at: status === "sent" ? new Date().toISOString() : null })
      .eq("id", data.id);
    if (updateError) return { ok: false, message: GENERIC_ERROR };
  }
  refresh();
  if (status === "failed") return { ok: false, message: "L'envoi a échoué. Le message est enregistré." };
  return {
    ok: true,
    message: status === "sent" ? "Message envoyé." : "Brouillon enregistré. Il n'est pas envoyé aux clients.",
  };
}
