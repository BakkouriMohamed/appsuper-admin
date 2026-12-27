"use client";

import { startTransition, useActionState } from "react";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Suggestion } from "@/config/suggestions";
import { updateSuggestions } from "./actions";

export function SuggestionsForm({ suggestions }: { suggestions: Suggestion[] }) {
  const [state, action, pending] = useActionState(updateSuggestions, null);
  return (
    <form
      className="grid gap-5"
      // Sans la prop action, React ne vide pas les champs : une erreur ne fait pas perdre le texte.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => action(formData));
      }}
    >
      <p className="text-sm text-muted-foreground">
        Elles s&apos;affichent sous le message pour l&apos;écrire en un clic. Vide le titre et le message pour
        cacher une suggestion.
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        {suggestions.map((suggestion, index) => (
          <fieldset key={index} className="grid gap-3">
            <legend className="mb-2 font-medium">Suggestion {index + 1}</legend>
            <Field label="Titre" name="title" defaultValue={suggestion.title} maxLength={60} />
            <div className="grid gap-2">
              <Label htmlFor={`suggestion-${index}`}>Message</Label>
              <Textarea
                id={`suggestion-${index}`}
                name="body"
                defaultValue={suggestion.body}
                maxLength={300}
                rows={2}
              />
            </div>
          </fieldset>
        ))}
      </div>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer les suggestions"}
      </Button>
    </form>
  );
}
