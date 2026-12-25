import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { getSuperAdmin } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage() {
  if (await getSuperAdmin()) redirect("/");
  return (
    <main className="flex min-h-dvh items-center justify-center bg-primary p-4">
      <div className="grid w-full max-w-sm gap-8 rounded-2xl bg-card p-6 sm:p-8">
        <Logo className="text-3xl text-primary" />
        <div className="grid gap-1">
          <h1 className="text-2xl font-bold">Connexion</h1>
          <p className="text-muted-foreground">Gestion de tous les cafés.</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
