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
    <main className="flex min-h-dvh flex-col bg-card lg:flex-row">
      <div className="relative h-52 shrink-0 overflow-hidden bg-primary sm:h-72 lg:sticky lg:top-0 lg:h-dvh lg:w-1/2">
        {/* Sur téléphone, le bas du comptoir sort du cadre pour garder les tasses visibles. */}
        <CounterScene className="absolute inset-x-0 -bottom-[18vw] h-[calc(100%+18vw)] w-full lg:bottom-0 lg:h-full" />
        <p className="absolute top-12 left-12 hidden max-w-80 font-heading text-4xl leading-tight font-bold text-brand-cream lg:block">
          Tous tes clients fidèles, au même comptoir.
        </p>
      </div>
      <div className="flex flex-1 justify-center px-6 py-10 lg:items-center">
        <div className="grid w-full max-w-sm content-start gap-8">
          <Logo className="h-14 text-primary" />
          <div className="grid gap-1">
            <h1 className="text-2xl font-bold">Connexion</h1>
            <p className="text-muted-foreground">Espace réservé au personnel du café.</p>
          </div>
          <LoginForm next={next} />
        </div>
      </div>
    </main>
  );
}
