"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createNotification } from "./actions";

type Option = { value: string; label: string };

export function NotificationForm({
  canSend,
  segments,
  clients,
  defaultTarget,
}: {
  canSend: boolean;
  segments: Option[];
  clients: Option[];
  defaultTarget: string;
}) {
  const [state, action, pending] = useActionState(createNotification, null);
  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="target">Pour qui ?</Label>
        <select
          id="target"
          name="target"
          defaultValue={defaultTarget}
          className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-base md:text-sm"
        >
          <optgroup label="Groupes">
            {segments.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
          {clients.length > 0 && (
            <optgroup label="Un seul client">
              {clients.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </div>
      <Field label="Titre" name="title" maxLength={60} required />
      <div className="grid gap-2">
        <Label htmlFor="body">Message</Label>
        <Textarea id="body" name="body" maxLength={300} rows={4} required aria-describedby="body-hint" />
        <p id="body-hint" className="text-xs text-muted-foreground">
          Pour une offre, indique sa durée et ses conditions.
        </p>
      </div>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>
        {canSend
          ? pending
            ? "Envoi…"
            : "Envoyer"
          : pending
            ? "Enregistrement…"
            : "Enregistrer le brouillon"}
      </Button>
    </form>
  );
}
