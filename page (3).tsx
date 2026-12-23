"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Lock, Trash2 } from "lucide-react";
import { templates, getTemplate } from "@/lib/templates";
import { TemplatePreview } from "@/components/template-preview";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DRAFT_KEY = "habi-borrador";
const SITE_KEY = "habi-sitio-v1";

type Draft = { templateId: string; siteName: string; savedAt: string };

function Crear() {
  const params = useSearchParams();
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(() => getTemplate(params.get("plantilla") ?? undefined).id);
  const [siteName, setSiteName] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const selected = getTemplate(selectedId);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Draft;
        setDraft(parsed);
        setSelectedId(getTemplate(parsed.templateId).id);
        setSiteName(parsed.siteName ?? "");
      }
    } catch {
      /* borrador ilegible: se empieza de cero */
    }
  }, []);

  function save() {
    const next: Draft = {
      templateId: selected.id,
      siteName: siteName.trim(),
      savedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {
      /* sin almacenamiento: el borrador vive solo en esta pestaña */
    }
    setDraft(next);
    let hasSite = false;
    try { hasSite = Boolean(localStorage.getItem(SITE_KEY)); } catch { /* sin almacenamiento */ }
    if (hasSite && !window.confirm("Ya tienes un sitio en el editor. ¿Empezar uno nuevo con esta plantilla? El borrador actual se sustituirá (puedes exportarlo antes desde el editor).")) return;
    router.push(`/editor?plantilla=${selected.id}&nuevo=1`);
  }

  function discard() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* nada que borrar */
    }
    setDraft(null);
    setSiteName("");
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
        Paso 1 de 3 · Sin registro
      </p>
      <h1 className="mt-3 max-w-2xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        Elige una plantilla para empezar
      </h1>
      <p className="mt-4 max-w-2xl text-muted">
        Tu elección se guarda como borrador en este navegador. Cuando exista tu cuenta, el borrador
        se vinculará a ella sin perder nada.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="grid gap-4 sm:grid-cols-2" aria-label="Plantillas disponibles">
          {templates.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => setSelectedId(t.id)}
                aria-pressed={selected.id === t.id}
                className={cn(
                  "block w-full overflow-hidden rounded-2xl border text-left transition-colors duration-[180ms]",
                  selected.id === t.id
                    ? "border-accent ring-1 ring-accent"
                    : "border-line hover:border-muted",
                )}
              >
                <span className="block aspect-[4/3]">
                  <TemplatePreview template={t} compact />
                </span>
                <span className="flex items-center justify-between bg-paper px-4 py-3">
                  <span>
                    <span className="block text-sm font-semibold">{t.name}</span>
                    <span className="block text-xs text-muted">{t.use}</span>
                  </span>
                  {t.plan === "pro" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
                      <Lock aria-hidden className="size-3" /> Pro
                    </span>
                  ) : (
                    <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold">
                      Gratis
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-3xl border border-line">
            <div className="aspect-[4/5] max-h-[440px] w-full">
              <TemplatePreview template={selected} />
            </div>
          </div>
          <label htmlFor="nombre-sitio" className="mt-6 block text-sm font-medium">
            Nombre de tu sitio <span className="font-normal text-muted">(opcional)</span>
          </label>
          <input
            id="nombre-sitio"
            value={siteName}
            maxLength={60}
            onChange={(e) => setSiteName(e.target.value)}
            placeholder="Ej.: Carpintería Martín"
            className="mt-2 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm"
          />
          {selected.plan === "pro" && (
            <p className="mt-3 text-sm text-muted">
              Es una plantilla Pro: puedes preparar tu borrador con ella y solo se te pedirá mejorar
              el plan al publicar.
            </p>
          )}
          <Button type="button" onClick={save} className="mt-5 w-full">
            Empezar a editar
          </Button>
          {draft && (
            <div role="status" className="mt-4 rounded-2xl border border-line bg-surface/60 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium">
                <Check aria-hidden className="size-4 text-accent" />
                Borrador guardado en este navegador
              </p>
              <p className="mt-1 text-muted">
                Plantilla «{getTemplate(draft.templateId).name}»
                {draft.siteName ? ` · ${draft.siteName}` : ""}. Tu sitio se guarda en este
                navegador mientras editas, sin registro.
              </p>
              <button
                type="button"
                onClick={discard}
                className="mt-3 inline-flex items-center gap-1.5 font-medium text-accent underline-offset-4 hover:underline"
              >
                <Trash2 aria-hidden className="size-4" /> Descartar borrador
              </button>
            </div>
          )}
          <Link href="/#plantillas" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mt-4")}>
            Volver a los ejemplos
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CrearPage() {
  return (
    <Suspense>
      <Crear />
    </Suspense>
  );
}
