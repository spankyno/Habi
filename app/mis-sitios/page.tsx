import type { Metadata } from "next";
import Link from "next/link";
import { supabaseConfigured } from "@/lib/supabase/config";
import { Panel } from "@/components/panel";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mis sitios",
  robots: { index: false, follow: false },
};

export default function MisSitiosPage() {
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
  return <Panel />;
}
