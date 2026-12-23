"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { plans } from "@/lib/config";
import { parseSiteDocument } from "@/lib/site-schema";
import { SiteRenderer } from "@/components/site-renderer";
import { ClaimLocalDraft, SignOutButton, SiteActions } from "@/components/panel-actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SiteRow = {
  id: string;
  name: string;
  slug: string;
  status: string;
  content: unknown;
  updated_at: string;
};

/** Panel en el navegador con la sesión del usuario (la misma que usa el
 *  editor). Evita depender del render de servidor para datos de cuenta. */
export function Panel() {
  const router = useRouter();
  const [state, setState] = useState<
    | { kind: "loading" }
    | { kind: "error"; message: string }
    | { kind: "ready"; email: string; planId: "free" | "pro"; sites: SiteRow[] }
  >({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      if (!supabase) {
        setState({ kind: "error", message: "Las cuentas no están configuradas en este despliegue." });
        return;
      }
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/entrar?next=/mis-sitios");
        return;
      }
      const user = session.user;
      const [{ data: profile }, { data: sites, error }] = await Promise.all([
        supabase.from("profiles").select("plan").eq("id", user.id).maybeSingle(),
        supabase
          .from("sites")
          .select("id, name, slug, status, content, updated_at")
          .eq("owner_id", user.id)
          .order("updated_at", { ascending: false }),
      ]);
      if (cancelled) return;
      if (error) {
        setState({
          kind: "error",
          message: `No se han podido cargar tus sitios (${error.message}). Comprueba que ejecutaste supabase/schema.sql completo y recarga.`,
        });
        return;
      }
      setState({
        kind: "ready",
        email: user.email ?? "",
        planId: profile?.plan === "pro" ? "pro" : "free",
        sites: (sites ?? []) as SiteRow[],
      });
    })().catch((e: unknown) => {
      if (!cancelled)
        setState({
          kind: "error",
          message: e instanceof Error ? e.message : "Algo ha fallado al cargar el panel.",
        });
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (state.kind === "loading")
    return (
      <div className="mx-auto max-w-6xl px-5 py-14" role="status">
        <h1 className="font-display text-4xl font-semibold tracking-tight">Mis sitios</h1>
        <p className="mt-3 text-muted">Cargando tu cuenta…</p>
      </div>
    );

  if (state.kind === "error")
    return (
      <div className="mx-auto max-w-2xl px-5 py-14">
        <h1 className="font-display text-4xl font-semibold tracking-tight">Mis sitios</h1>
        <p role="alert" className="mt-8 rounded-3xl border border-accent bg-accent-soft/50 p-6 text-sm leading-relaxed">
          {state.message}
        </p>
        <div className="mt-6 flex gap-2">
          <button type="button" className={buttonVariants({ size: "sm" })} onClick={() => window.location.reload()}>
            Reintentar
          </button>
          <Link href="/editor" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Ir al editor
          </Link>
        </div>
      </div>
    );

  const plan = plans[state.planId];
  const list = state.sites;
  const atLimit = list.length >= plan.maxSites;

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Plan {plan.name}
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">Mis sitios</h1>
          <p className="mt-2 text-muted" role="status">
            {list.length} de {plan.maxSites} sitios · {state.email}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/mis-sitios/envios" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Envíos
          </Link>
          <Link href="/pro" className={buttonVariants({ variant: "outline", size: "sm" })}>
            {plan.id === "pro" ? "Gestionar Pro" : "Pasar a Pro"}
          </Link>
          <SignOutButton />
          {atLimit ? (
            <p className="self-center text-sm text-muted">
              Límite alcanzado en {plan.name}{plan.id === "free" ? "; con Pro, hasta 25." : "."}
            </p>
          ) : (
            <Link href="/crear" className={buttonVariants()}>
              <Plus aria-hidden /> Nuevo sitio
            </Link>
          )}
        </div>
      </div>

      <div className="mt-10">
        <ClaimLocalDraft />
      </div>

      {list.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line p-10 text-center">
          <p className="font-display text-2xl font-semibold">Aún no tienes sitios</p>
          <p className="mx-auto mt-2 max-w-md text-muted">
            Elige una plantilla, edítala y publícala. En menos de cinco minutos tendrás tu URL.
          </p>
          <Link href="/crear" className={cn(buttonVariants(), "mt-6")}>
            Crear gratis
          </Link>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((site) => {
            const parsed = parseSiteDocument(site.content);
            return (
              <li key={site.id} className="overflow-hidden rounded-3xl border border-line">
                <div className="relative h-44 overflow-hidden border-b border-line bg-surface" aria-hidden>
                  {parsed.success ? (
                    <div className="pointer-events-none absolute left-0 top-0 w-[286%] origin-top-left scale-[0.35]">
                      <SiteRenderer doc={parsed.data} editing />
                    </div>
                  ) : (
                    <p className="p-6 text-sm text-muted">Sin vista previa</p>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-xl font-semibold">{site.name}</h2>
                      <p className="truncate text-sm text-muted">/p/{site.slug}</p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
                        site.status === "published"
                          ? "bg-accent-soft text-accent"
                          : "bg-surface text-muted",
                      )}
                    >
                      {site.status === "published" ? "Publicado" : "Borrador"}
                    </span>
                  </div>
                  <div className="mt-4">
                    <SiteActions id={site.id} slug={site.slug} status={site.status} name={site.name} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
