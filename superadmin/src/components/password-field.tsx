"use client";

import { useState } from "react";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";
import { generatePassword } from "@/lib/cafe";

/** Mot de passe visible : le super-admin doit pouvoir le lire pour le donner au gérant. */
export function PasswordField({ label = "Mot de passe" }: { label?: string }) {
  const [password, setPassword] = useState("");
  return (
    <div className="grid grid-cols-[1fr_auto] items-end gap-2">
      <Field
        label={label}
        name="password"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        minLength={8}
        maxLength={72}
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Button type="button" variant="outline" onClick={() => setPassword(generatePassword())}>
        Générer
      </Button>
    </div>
  );
}
