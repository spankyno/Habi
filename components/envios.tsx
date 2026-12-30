"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Submission = {
  id: string;
  site_id: string;
  data: { variant?: string; name?: string; email?: string; message?: string };
  created_at: string;
};

/** Bandeja de envíos de los formularios Pro del dueño. */
export function Envios() {
  const router = useRouter();
  const [items, setItems] = useState<Submission[] | null>(null);
  const [siteNames, setSiteNames] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setItems([]);
      return;
    }
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/entrar?next=/mis-sitios/envios");
        return;
      }
      const [{ data: subs, error: subsError }, { data: sites }] = await Promise.all([
        supabase
          .from("form_submissions")
          .select("id, site_id, data, created_at")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase.from("sites").select("id, name").eq("owner_id", session.user.id),
      ]);
      if (subsError) setError(subsError.message);
      // Los datos vienen de visitantes: solo se aceptan textos
      const text = (v: unknown) => (typeof v === "string" ? v : "");
      setItems(
        ((subs ?? []) as Submission[]).map((s) => ({
          ...s,
          data: {
            variant: text(s.data?.variant),
            name: text(s.data?.name),
            email: text(s.data?.email),
            message: text(s.data?.message),
          },
        })),
      );
      setSiteNames(Object.fromEntries((sites ?? []).map((s) => [s.id, s.name])));
    })();
  }, [router]);

  async function remove(id: string) {
    const supabase = createClient();
    if (!supabase || !window.confirm("¿Eliminar este envío?")) return;
    const { error: deleteError } = await supabase.from("form_submissions").delete().eq("id", id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setItems((prev) => (prev ?? []).filter((i) => i.id !== id));
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Formularios</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">Envíos</h1>
          <p className="mt-2 text-muted">Mensajes y altas de newsletter de tus páginas Pro.</p>
        </div>
        <Link href="/mis-sitios" className={buttonVariants({ variant: "outline", size: "sm" })}>
          Mis sitios
        </Link>
      </div>

      {error && (
        <p role="alert" className="mt-8 rounded-3xl border border-accent bg-accent-soft/50 p-5 text-sm">
          {error}
        </p>
      )}

      {items === null ? (
        <p className="mt-10 text-muted" role="status">Cargando envíos…</p>
      ) : items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-line p-10 text-center">
          <Mail aria-hidden className="mx-auto size-8 text-muted" />
          <p className="mt-3 font-display text-2xl font-semibold">Sin envíos todavía</p>
          <p className="mx-auto mt-2 max-w-md text-muted">
            Añade un bloque Formulario a una página Pro, publícala y los mensajes aparecerán aquí.
          </p>
        </div>
      ) : (
        <ul className="mt-10 space-y-4">
          {items.map((item) => (
            <li key={item.id} className="rounded-3xl border border-line p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {item.data.name || item.data.email || "Sin nombre"}
                    <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-xs font-semibold text-muted">
                      {item.data.variant === "newsletter" ? "Newsletter" : "Contacto"}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {item.data.email} · {siteNames[item.site_id] ?? "Sitio"} ·{" "}
                    {new Date(item.created_at).toLocaleString("es-ES")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void remove(item.id)}
                  className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-accent")}
                  aria-label="Eliminar envío"
                >
                  <Trash2 aria-hidden /> Eliminar
                </button>
              </div>
              {item.data.message && (
                <p className="mt-3 whitespace-pre-wrap leading-relaxed">{item.data.message}</p>
              )}
              {item.data.email && /^[^\s@?&#%]+@[^\s@?&#%]+$/.test(item.data.email) && (
                <a
                  href={`mailto:${item.data.email}`}
                  className="mt-3 inline-block text-sm font-medium text-accent underline-offset-4 hover:underline"
                >
                  Responder por correo
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
