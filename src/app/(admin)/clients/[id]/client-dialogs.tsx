"use client";

import { CreditCard, Pencil, QrCode } from "lucide-react";
import { useActionState, useState } from "react";
import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ActionState } from "@/lib/action-result";
import { renameClient, replaceCard } from "./actions";

type FormAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

/** Fenêtre avec un formulaire, qui se ferme quand l'enregistrement a réussi. */
function FormDialog({
  trigger,
  title,
  description,
  submitLabel,
  action,
  children,
}: {
  trigger: React.ReactNode;
  title: string;
  description: string;
  submitLabel: string;
  action: FormAction;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogForm action={action} submitLabel={submitLabel} onSuccess={() => setOpen(false)}>
          {children}
        </DialogForm>
      </DialogContent>
    </Dialog>
  );
}

function DialogForm({
  action,
  submitLabel,
  onSuccess,
  children,
}: {
  action: FormAction;
  submitLabel: string;
  onSuccess: () => void;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(async (previous: ActionState, formData: FormData) => {
    const result = await action(previous, formData);
    if (result?.ok) onSuccess();
    return result;
  }, null);
  return (
    <form action={formAction} className="grid gap-4">
      {children}
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : submitLabel}
      </Button>
    </form>
  );
}

export function RenameDialog({
  clientId,
  displayName,
  firstName,
  birthday,
}: {
  clientId: string;
  displayName: string;
  firstName: string | null;
  birthday: string | null;
}) {
  return (
    <FormDialog
      trigger={
        <Button variant="outline">
          <Pencil aria-hidden /> Renommer
        </Button>
      }
      title={`Renommer ${displayName}`}
      description="Les cafés déjà gagnés restent sur la carte."
      submitLabel="Enregistrer"
      action={renameClient.bind(null, clientId)}
    >
      <Field
        label="Prénom"
        name="first_name"
        defaultValue={firstName ?? ""}
        maxLength={60}
        autoComplete="off"
      />
      <Field
        label="Date d'anniversaire (facultatif)"
        name="birthday"
        type="date"
        defaultValue={birthday ?? ""}
      />
    </FormDialog>
  );
}

export function ReplaceCardDialog({ clientId, displayName }: { clientId: string; displayName: string }) {
  return (
    <FormDialog
      trigger={
        <Button variant="outline">
          <CreditCard aria-hidden /> Changer de carte
        </Button>
      }
      title="Changer de carte"
      description={`L'ancienne carte de ${displayName} ne marchera plus. Ses cafés sont gardés.`}
      submitLabel="Lier la nouvelle carte"
      action={replaceCard.bind(null, clientId)}
    >
      <Field
        label="Code de la nouvelle carte"
        name="code"
        placeholder="CHS-0012"
        hint="Le numéro suffit, sans les 4 derniers caractères."
        autoCapitalize="characters"
        autoComplete="off"
        required
      />
    </FormDialog>
  );
}

/** Pour un client qui a changé de téléphone ou effacé sa carte. */
export function ShowCardDialog({ children }: { children: React.ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <QrCode aria-hidden /> Montrer la carte
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Retrouver sa carte</DialogTitle>
          <DialogDescription>
            Le client scanne ce code avec son téléphone : sa carte s&apos;ouvre avec tous ses cafés.
          </DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
