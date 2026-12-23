"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, CreditCard, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { plans } from "@/lib/config";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const proFeatures = [
  `Hasta ${plans.pro.maxSites} sitios`,
  "Sin marca de agua",
  "Todas las plantillas",
  "Formularios de contacto y newsletter",
  "Mapa, calendario, pagos y embeds",
  "Dominio personalizado (fase 5)",
];

export function ProPanel({ stripeReady }: { stripeReady: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [plan, setPlan] = useState<"free" | "pro" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setPlan("free");
      return;
    }
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/entrar?next=/pro");
        return;
      }
      const { data } = await supabase
        .from("profiles")
        .select("plan")
        .eq("id", session.user.id)
        .maybeSingle();
      setPlan(data?.plan === "pro" ? "pro" : "free");
    })();
  }, [router]);

  async function go(path: string, body?: Record<string, string>) {
    setBusy(true);
    setError("");
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    }).catch(() => null);
    const data = res
      ? ((await res.json().catch(() => null)) as { url?: string; error?: string } | null)
      : null;
    if (res?.ok && data?.url) {
      window.location.href = data.url;
      return;
    }
    setError(data?.error ?? "Algo ha fallado. Inténtalo de nuevo.");
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Plan Pro</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        Tu página, sin límites de Free
      </h1>

      {params.get("ok") && (
        <p role="status" className="mt-6 rounded-3xl border border-line bg-surface/60 p-5 text-sm leading-relaxed">
          Pago recibido. Si tu plan aún aparece como Free, espera unos segundos y recarga: la
          confirmación de Stripe tarda un instante.
        </p>
      )}
      {params.get("cancelado") && (
        <p role="status" className="mt-6 rounded-3xl border border-line bg-surface/60 p-5 text-sm">
          Pago cancelado. No se te ha cobrado nada y tu plan sigue como estaba.
        </p>
      )}

      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {proFeatures.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      {!stripeReady ? (
        <div className="mt-10 rounded-3xl border border-line bg-surface/60 p-6 text-sm leading-relaxed">
          <p className="flex items-center gap-2 font-medium">
            <Lock aria-hidden className="size-4 text-accent" /> Los pagos aún no están conectados
            en este despliegue.
          </p>
          <p className="mt-2 text-muted">
            Falta crear la cuenta de Stripe (modo de prueba primero) y definir sus variables en
            Vercel; pasos en el README, «Fase 4». Mientras tanto puedes probar los bloques Pro en
            el editor sin pagar.
          </p>
          <Link href="/editor" className={cn(buttonVariants({ size: "sm" }), "mt-4")}>
            Probar el editor
          </Link>
        </div>
      ) : plan === null ? (
        <p className="mt-10 text-muted" role="status">Cargando tu plan…</p>
      ) : plan === "pro" ? (
        <div className="mt-10 rounded-3xl border-2 border-accent bg-accent-soft/40 p-7">
          <p className="font-display text-2xl font-semibold">Ya eres Pro</p>
          <p className="mt-2 leading-relaxed text-muted">
            Gestiona tu tarjeta, tus facturas o la cancelación en el portal de Stripe. Si cancelas,
            no se borra nada: conservas tus sitios y datos, y las funciones Pro se desactivan al
            terminar el periodo pagado.
          </p>
          <Button type="button" className="mt-5" disabled={busy} onClick={() => void go("/api/stripe/portal")}>
            <CreditCard aria-hidden /> Gestionar suscripción
          </Button>
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-line p-7">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Mensual</p>
            <p className="mt-2 font-display text-5xl font-semibold">
              {plans.pro.priceMonthly} €<span className="text-lg text-muted">/mes</span>
            </p>
            <Button type="button" variant="outline" className="mt-5 w-full" disabled={busy}
              onClick={() => void go("/api/stripe/checkout", { interval: "month" })}>
              Pasar a Pro mensual
            </Button>
          </div>
          <div className="rounded-3xl border-2 border-accent bg-accent-soft/40 p-7">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent">
              Anual · 2 meses gratis
            </p>
            <p className="mt-2 font-display text-5xl font-semibold">
              {plans.pro.priceYearly} €<span className="text-lg text-muted">/año</span>
            </p>
            <Button type="button" className="mt-5 w-full" disabled={busy}
              onClick={() => void go("/api/stripe/checkout", { interval: "year" })}>
              Pasar a Pro anual
            </Button>
          </div>
          <p className="text-sm text-muted sm:col-span-2">
            Pago seguro con Stripe. Cancela cuando quieras desde el portal; no se borra nada.
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 text-sm text-accent">{error}</p>
      )}
    </div>
  );
}
