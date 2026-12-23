"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { GENERIC_ERROR, toActionState, type ActionState } from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";

const renameSchema = z.object({
  first_name: z.string().trim().max(60, "Le prénom est trop long."),
  birthday: z.union([z.literal(""), z.iso.date("La date n'est pas valide.")]),
});

export async function renameClient(
  clientId: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = renameSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rename_client", {
    p_client_id: clientId,
    p_first_name: parsed.data.first_name,
    p_birthday: parsed.data.birthday || undefined,
  });
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return toActionState(data, "Client enregistré.");
}

export async function replaceCard(
  clientId: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("replace_card", {
    p_client_id: clientId,
    p_new_code: String(formData.get("code") ?? ""),
  });
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return toActionState(data, "Nouvelle carte liée. L'ancienne est désactivée.");
}
