"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Suggestion } from "@/config/suggestions";
import type { ActionState } from "@/lib/action-result";
import { createNotification } from "./actions";

type Option = { value: string; label: string };

export function NotificationForm({
  suggestions,
  segments,
  clients,
  defaultTarget,
}: {
  suggestions: Suggestion[];
  segments: Option[];
  clients: Option[];
  defaultTarget: string;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [state, action, pending] = useActionState(async (previous: ActionState, formData: FormData) => {
    const result = await createNotification(previous, formData);
    if (result?.ok) {
      setTitle("");
      setBody("");
    }
    return result;
  }, null);
  return (
    <form
      className="grid max-w-2xl gap-4"
      // Sans la prop action, React ne remet pas le groupe choisi à zéro après un refus.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => action(formData));
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="target">Pour qui ?</Label>
        <select
          id="target"
          name="target"
          defaultValue={defaultTarget}
          className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base"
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
      <Field
        label="Titre"
        name="title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={60}
        required
      />
      <div className="grid gap-2">
        <Label htmlFor="body">Message</Label>
        <Textarea
          id="body"
          name="body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={300}
          rows={4}
          required
          aria-describedby="body-hint"
        />
        <p id="body-hint" className="text-xs text-muted-foreground">
          Pour une offre, indique sa durée et ses conditions.
        </p>
      </div>
      {suggestions.length > 0 && (
        <div role="group" aria-labelledby="suggestions-label" className="grid gap-2">
          <p id="suggestions-label" className="text-sm font-medium">
            Suggestions
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  setTitle(suggestion.title);
                  setBody(suggestion.body);
                }}
                className="grid content-start gap-1 rounded-xl bg-secondary px-4 py-3 text-left outline-offset-2 hover:bg-accent focus-visible:outline-3 focus-visible:outline-ring"
              >
                <span className="font-medium">{suggestion.title}</span>
                <span className="line-clamp-2 text-sm text-muted-foreground">{suggestion.body}</span>
              </button>
            ))}
          </div>
          <Link href="/reglages" className="py-1 text-sm font-medium underline underline-offset-4">
            Modifier les suggestions
          </Link>
        </div>
      )}
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Envoi…" : "Envoyer"}
      </Button>
    </form>
  );
}
