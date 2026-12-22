"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { templates, type Template } from "@/lib/templates";
import { TemplatePreview } from "@/components/template-preview";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const filters = [
  { id: "todas", label: "Todas" },
  { id: "free", label: "Gratis" },
  { id: "pro", label: "Pro" },
] as const;

export function TemplateGallery() {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("todas");
  const [selected, setSelected] = useState<Template>(templates[0]);
  const visible = templates.filter((t) => filter === "todas" || t.plan === filter);

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filtrar plantillas">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-[180ms]",
              filter === f.id ? "border-ink bg-ink text-paper" : "border-line hover:bg-surface",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="grid gap-4 sm:grid-cols-2">
          {visible.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => setSelected(t)}
                aria-pressed={selected.id === t.id}
                className={cn(
                  "block w-full overflow-hidden rounded-2xl border text-left transition-colors duration-[180ms]",
                  selected.id === t.id ? "border-accent ring-1 ring-accent" : "border-line hover:border-muted",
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
            <div className="aspect-[4/5] max-h-[520px] w-full">
              <TemplatePreview template={selected} />
            </div>
          </div>
          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-semibold">{selected.name}</h3>
              <p className="text-sm text-muted">
                {selected.use} · {selected.plan === "pro" ? "Plantilla Pro" : "Plantilla gratuita"}
              </p>
              {selected.plan === "pro" && (
                <p className="mt-1 text-sm text-muted">
                  Puedes probarla en el editor; solo se pide Pro al publicar.
                </p>
              )}
            </div>
            <Link
              href={`/crear?plantilla=${selected.id}`}
              className={buttonVariants({ size: "sm" })}
            >
              Usar esta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
