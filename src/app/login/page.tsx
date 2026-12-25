import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { getStaff } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/redirect";
import { CounterScene } from "./counter-scene";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const next = safeRedirectPath((await searchParams).next);
  if (await getStaff()) redirect(next);

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center bg-primary p-4">
      <CounterScene className="fixed inset-0 -z-10 size-full" />
      <div className="grid w-full max-w-sm gap-6 rounded-2xl bg-card p-6 shadow-2xl sm:p-8">
        <Logo className="mx-auto h-14 text-primary" />
        <div className="grid gap-1 text-center">
          <h1 className="text-2xl font-bold">Connexion</h1>
          <p className="text-muted-foreground">Espace réservé au personnel du café.</p>
        </div>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
