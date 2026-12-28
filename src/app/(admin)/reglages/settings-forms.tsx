"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { ActionState } from "@/lib/action-result";
import { addStaff, removeStaff, updateBirthdaySettings, updateSettings } from "./actions";

export function SettingsForm({
  business,
}: {
  business: { name: string; stamps_required: number; reward_label: string; stamp_cooldown_minutes: number };
}) {
  const [state, action, pending] = useActionState(updateSettings, null);
  return (
    <form action={action} className="grid gap-4">
      <Field label="Nom du café" name="name" defaultValue={business.name} maxLength={80} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Cafés pour une récompense"
          name="stamps_required"
          type="number"
          min={1}
          max={50}
          defaultValue={business.stamps_required}
          required
        />
        <Field
          label="Récompense"
          name="reward_label"
          defaultValue={business.reward_label}
          maxLength={80}
          required
        />
      </div>
      <Field
        label="Délai entre deux cafés (minutes)"
        name="stamp_cooldown_minutes"
        type="number"
        min={0}
        max={1440}
        defaultValue={business.stamp_cooldown_minutes}
        hint="Évite d'ajouter deux cafés par erreur sur la même carte."
        required
      />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}

export function BirthdayForm({
  business,
}: {
  business: { birthday_enabled: boolean; birthday_percent: number };
}) {
  const [state, action, pending] = useActionState(updateBirthdaySettings, null);
  return (
    // Les clés remettent les champs à la valeur enregistrée : React vide le formulaire après l'envoi.
    <form action={action} className="grid gap-4">
      <p className="text-sm text-muted-foreground">
        Le matin de son anniversaire, le client reçoit tout seul une remise sur une boisson, valable ce
        jour-là. Ton équipe la valide en scannant sa carte.
      </p>
      <label className="flex min-h-11 items-center gap-3">
        <input
          key={String(business.birthday_enabled)}
          type="checkbox"
          name="birthday_enabled"
          defaultChecked={business.birthday_enabled}
          className="size-5 shrink-0 accent-primary"
        />
        Envoyer l&apos;offre automatiquement
      </label>
      <Field
        label="Remise sur une boisson (%)"
        name="birthday_percent"
        type="number"
        min={1}
        max={100}
        defaultValue={business.birthday_percent}
        required
      />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}

export function AddStaffForm() {
  const [state, action, pending] = useActionState(addStaff, null);
  return (
    <form action={action} className="grid gap-4">
      <Field label="Email" name="email" type="email" autoComplete="off" required />
      <Field
        label="Mot de passe"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        hint="Au moins 8 caractères. Donne-le toi-même à la personne."
        required
      />
      <div className="grid gap-2">
        <Label htmlFor="role">Rôle</Label>
        <select
          id="role"
          name="role"
          defaultValue="staff"
          className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base"
        >
          <option value="staff">Équipe : cafés et récompenses</option>
          <option value="owner">Gérant : accès complet</option>
        </select>
      </div>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Création…" : "Ajouter à l'équipe"}
      </Button>
    </form>
  );
}

export function RemoveStaffButton({ userId, email }: { userId: string; email: string }) {
  const [state, action, pending] = useActionState<ActionState>(() => removeStaff(userId), null);
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!confirm(`Supprimer l'accès de ${email} ?`)) event.preventDefault();
      }}
    >
      <Button type="submit" variant="ghost" size="sm" disabled={pending} aria-label={`Supprimer ${email}`}>
        {state && !state.ok ? "Réessayer" : "Supprimer"}
      </Button>
    </form>
  );
}
