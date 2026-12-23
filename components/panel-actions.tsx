"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink, LogOut, Pencil, Save, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { parseSiteDocument } from "@/lib/site-schema";
import { SITE_KEY } from "@/components/editor/editor";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteActions({
  id,
  slug,
  status,
  name,
}: {
  id: string;
  slug: string;
  status: string;
  name: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function act(action: () => Promise<Response>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError("");
    const res = await action();
    setBusy(false);
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Algo ha fallado. Inténtalo de nuevo.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Link href={`/editor?sitio=${id}`} className={buttonVariants({ size: "sm" })}>
          <Pencil aria-hidden /> Editar
        </Link>
        {status === "published" && (
          <Link
            href={`/p/${slug}`}
            target="_blank"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ExternalLink aria-hidden /> Ver
          </Link>
        )}
        <button
          type="button"
          disabled={busy}
          className={buttonVariants({ variant: "outline", size: "sm" })}
          onClick={() => void act(() => fetch(`/api/sitios/${id}/duplicar`, { method: "POST" }))}
        >
          <Copy aria-hidden /> Duplicar
        </button>
        <button
          type="button"
          disabled={busy}
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-accent")}
          onClick={() =>
            void act(
              () => fetch(`/api/sitios/${id}`, { method: "DELETE" }),
              `¿Eliminar «${name}»? Se borrará también su página publicada. No se puede deshacer.`,
            )
          }
        >
          <Trash2 aria-hidden /> Eliminar
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

/** Reclama el borrador hecho sin cuenta y lo guarda en la cuenta. */
export function ClaimLocalDraft() {
  const router = useRouter();
  const [localName, setLocalName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SITE_KEY);
      if (!raw) return;
      const parsed = parseSiteDocument(JSON.parse(raw));
      if (parsed.success) setLocalName(parsed.data.name || "Mi sitio");
    } catch {
      /* sin borrador local */
    }
  }, []);

  if (!localName) return null;

  async function claim() {
    setBusy(true);
    setError("");
    try {
      const doc = JSON.parse(localStorage.getItem(SITE_KEY) ?? "null");
      const res = await fetch("/api/sitios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc }),
      });
      const data = (await res.json().catch(() => null)) as
        | { site?: { id: string }; error?: string }
        | null;
      if (!res.ok || !data?.site) {
        setError(data?.error ?? "No se pudo guardar el borrador en tu cuenta.");
        return;
      }
      router.push(`/editor?sitio=${data.site.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mb-8 rounded-3xl border border-accent bg-accent-soft/50 p-6">
      <p className="font-medium">Tienes un borrador sin cuenta: «{localName}»</p>
      <p className="mt-1 text-sm text-muted">
        Guárdalo en tu cuenta para publicarlo y seguir editándolo desde cualquier sitio.
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={() => void claim()}
        className={cn(buttonVariants({ size: "sm" }), "mt-4")}
      >
        <Save aria-hidden /> Guardar en mi cuenta y editar
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className={buttonVariants({ variant: "outline", size: "sm" })}
      onClick={async () => {
        const supabase = createClient();
        await supabase?.auth.signOut();
        router.push("/");
        router.refresh();
      }}
    >
      <LogOut aria-hidden /> Cerrar sesión
    </button>
  );
}
