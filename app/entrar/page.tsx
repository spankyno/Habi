"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Entrar() {
  const params = useSearchParams();
  const router = useRouter();
  const next = params.get("next") ?? "/mis-sitios";

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/mis-sitios");
    });
  }, [next, router]);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    params.get("error") ? "El enlace no ha funcionado. Pide uno nuevo." : "",
  );

  async function withGoogle() {
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      setError("Google no está disponible todavía. Usa el enlace mágico por correo.");
      setBusy(false);
    }
  }

  async function withMagicLink(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase || !email.trim()) return;
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setBusy(false);
    if (error) setError("No se pudo enviar el enlace. Revisa el correo e inténtalo de nuevo.");
    else setSent(true);
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Tu cuenta</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">
        Entra para publicar
      </h1>
      <p className="mt-3 leading-relaxed text-muted">
        Sin contraseñas: con Google o con un enlace mágico a tu correo. Tu borrador hecho sin
        cuenta se conserva y se vincula a ella.
      </p>

      {!supabaseConfigured ? (
        <div className="mt-8 rounded-3xl border border-line bg-surface/60 p-6 text-sm leading-relaxed">
          <p className="font-medium">Las cuentas aún no están conectadas en este despliegue.</p>
          <p className="mt-2 text-muted">
            Falta crear el proyecto gratuito de Supabase y definir sus dos variables en Vercel
            (pasos en el README, «Fase 3»). Mientras tanto, el editor sigue funcionando sin
            registro y tu borrador queda guardado en este navegador.
          </p>
          <Link href="/editor" className={cn(buttonVariants({ size: "sm" }), "mt-4")}>
            Seguir editando sin cuenta
          </Link>
        </div>
      ) : sent ? (
        <div role="status" className="mt-8 rounded-3xl border border-line bg-surface/60 p-6">
          <p className="font-medium">Revisa tu correo</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Te hemos enviado un enlace a <span className="font-medium text-ink">{email}</span>.
            Ábrelo en este mismo navegador para entrar sin perder tu borrador.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          <Button type="button" variant="ink" className="w-full" disabled={busy} onClick={() => void withGoogle()}>
            Continuar con Google
          </Button>
          <p className="flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-muted" aria-hidden>
            <span className="h-px flex-1 bg-line" /> o con tu correo <span className="h-px flex-1 bg-line" />
          </p>
          <form onSubmit={(e) => void withMagicLink(e)} className="space-y-3">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                Correo electrónico
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm"
              />
            </label>
            <Button type="submit" className="w-full" disabled={busy}>
              <Mail aria-hidden /> Enviarme el enlace mágico
            </Button>
          </form>
          {error && (
            <p role="alert" className="text-sm text-accent">
              {error}
            </p>
          )}
          <p className="text-xs leading-relaxed text-muted">
            Al entrar aceptas la{" "}
            <Link href="/privacidad" className="underline underline-offset-4">
              política de privacidad
            </Link>
            . Sin tarjeta y sin compromiso: el plan Free es gratis para siempre.
          </p>
        </div>
      )}
    </div>
  );
}

export default function EntrarPage() {
  return (
    <Suspense>
      <Entrar />
    </Suspense>
  );
}
