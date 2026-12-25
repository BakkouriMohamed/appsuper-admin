"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { PasswordField } from "@/components/password-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { suggestPrefix } from "@/lib/cafe";
import { createCafe } from "../actions";
import { CopyAccess } from "./copy-access";

export function CreateCafeForm({ adminSiteUrl }: { adminSiteUrl: string }) {
  const [state, action, pending] = useActionState(createCafe, null);
  // Champs contrôlés : React vide un formulaire après l'envoi, même quand il est refusé.
  const [name, setName] = useState("");
  const [customPrefix, setCustomPrefix] = useState<string | null>(null);
  const [stamps, setStamps] = useState("8");
  const [reward, setReward] = useState("1 café offert");
  const [email, setEmail] = useState("");
  const prefix = customPrefix ?? suggestPrefix(name);

  if (state?.ok) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-lg">{state.name} est prêt</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <p className="text-sm text-muted-foreground">
            Donne ces informations au gérant. Le mot de passe ne sera plus affiché ensuite.
          </p>
          <CopyAccess
            text={`Site : ${adminSiteUrl}\nEmail : ${state.email}\nMot de passe : ${state.password}`}
          />
          <Button asChild variant="outline">
            <Link href={`/cafes/${state.id}`}>Voir la fiche du café</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <form action={action} className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-lg">Le café</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Field
            label="Nom du café"
            name="name"
            maxLength={80}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Field
            label="Préfixe des cartes"
            name="card_prefix"
            minLength={2}
            maxLength={5}
            pattern="[A-Za-z]{2,5}"
            autoCapitalize="characters"
            required
            value={prefix}
            onChange={(event) => setCustomPrefix(event.target.value.toUpperCase())}
            hint={`2 à 5 lettres, comme ${prefix || "ATL"}-0001. Il ne pourra plus changer.`}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Cafés pour une récompense"
              name="stamps_required"
              type="number"
              min={1}
              max={50}
              required
              value={stamps}
              onChange={(event) => setStamps(event.target.value)}
            />
            <Field
              label="Récompense"
              name="reward_label"
              maxLength={80}
              required
              value={reward}
              onChange={(event) => setReward(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-lg">Le gérant</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="off"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <PasswordField />
        </CardContent>
      </Card>
      <FormMessage state={state} />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Création…" : "Créer le café"}
      </Button>
    </form>
  );
}
