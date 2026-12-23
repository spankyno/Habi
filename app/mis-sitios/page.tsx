import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/config";
import { plans } from "@/lib/config";
import { parseSiteDocument } from "@/lib/site-schema";
import { SiteRenderer } from "@/components/site-renderer";
import { ClaimLocalDraft, SignOutButton, SiteActions } from "@/components/panel-actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mis sitios",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function MisSitiosPage() {
  if (!supabaseConfigured) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <h1 className="font-display text-4xl font-semibold tracking-tight">Mis sitios</h1>
        <div className="mt-8 rounded-3xl border border-line bg-surface/60 p-6 text-sm leading-relaxed">
          <p className="font-medium">Las cuentas aún no están conectadas en este despliegue.</p>
          <p className="mt-2 text-muted">
            Crea el proyecto gratuito de Supabase, ejecuta <code>supabase/schema.sql</code> y define
            en Vercel <code>NEXT_PUBLIC_SUPABASE_URL</code> y{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (pasos en el README, «Fase 3»). Tu borrador
            del editor sigue guardado en este navegador.
          </p>
          <Link href="/editor" className={cn(buttonVariants({ size: "sm" }), "mt-4")}>
            Ir al editor
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase!.auth.getUser();
  if (!user) redirect("/entrar?next=/mis-sitios");

  const [{ data: profile }, { data: sites, error: sitesError }] = await Promise.all([
    supabase!.from("profiles").select("plan").eq("id", user.id).maybeSingle(),
    supabase!
      .from("sites")
      .select("id, name, slug, status, content, updated_at")
      .eq("owner_id", user.id)
      .order("updated_at", { ascending: false }),
  ]);

  const plan = profile?.plan === "pro" ? plans.pro : plans.free;
  const list = sites ?? [];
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
            {list.length} de {plan.maxSites} sitios · {user.email}
          </p>
        </div>
        <div className="flex gap-2">
          <SignOutButton />
          {atLimit ? (
            <p className="self-center text-sm text-muted">
              Límite alcanzado en {plan.name}
              {plan.id === "free" ? "; Pro llega en la fase 4." : "."}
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

      {sitesError && (
        <p role="alert" className="mb-8 rounded-3xl border border-accent bg-accent-soft/50 p-6 text-sm leading-relaxed">
          No se han podido cargar tus sitios ({sitesError.message}). Si acabas de crear el
          proyecto de Supabase, comprueba que ejecutaste <code>supabase/schema.sql</code> completo
          y recarga esta página.
        </p>
      )}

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
                    <SiteActions
                      id={site.id}
                      slug={site.slug}
                      status={site.status}
                      name={site.name}
                    />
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
