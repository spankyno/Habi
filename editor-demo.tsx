"use client";

import { useState } from "react";
import Link from "next/link";
import { Monitor, Smartphone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const palettes = [
  { id: "arcilla", name: "Arcilla", bg: "#faf6ef", ink: "#292019", accent: "#a63d22", soft: "#efe3d3" },
  { id: "bosque", name: "Bosque", bg: "#f4f1ea", ink: "#1f2421", accent: "#38604c", soft: "#e2e8dd" },
  { id: "tinta", name: "Tinta", bg: "#f2f0ec", ink: "#1d1d22", accent: "#333a56", soft: "#e0e2ea" },
  { id: "noche", name: "Noche", bg: "#1c1917", ink: "#f2eadf", accent: "#e08a6d", soft: "#33291f" },
] as const;

/**
 * Demo visual del editor (fase 1): los controles funcionan y la vista
 * previa reacciona, para enseñar el producto sin prometer el editor aún.
 */
export function EditorDemo() {
  const [palette, setPalette] = useState<(typeof palettes)[number]>(palettes[0]);
  const [headline, setHeadline] = useState("Carpintería a medida en Burgos");
  const [centered, setCentered] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [showSocial, setShowSocial] = useState(true);

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface/60">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <p className="text-sm font-medium">
          Editor <span className="text-muted">· prueba los controles</span>
        </p>
        <div className="flex items-center gap-1" role="group" aria-label="Tamaño de la vista previa">
          <button
            type="button"
            aria-pressed={!mobile}
            aria-label="Vista de escritorio"
            onClick={() => setMobile(false)}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full transition-colors duration-[180ms]",
              !mobile ? "bg-ink text-paper" : "hover:bg-surface",
            )}
          >
            <Monitor aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-pressed={mobile}
            aria-label="Vista de móvil"
            onClick={() => setMobile(true)}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full transition-colors duration-[180ms]",
              mobile ? "bg-ink text-paper" : "hover:bg-surface",
            )}
          >
            <Smartphone aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-[240px_1fr]">
        <div className="space-y-5 border-b border-line p-5 md:border-b-0 md:border-r">
          <div>
            <label htmlFor="demo-titular" className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              Titular
            </label>
            <input
              id="demo-titular"
              value={headline}
              maxLength={60}
              onChange={(e) => setHeadline(e.target.value)}
              className="mt-2 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm"
            />
          </div>
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              Paleta
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {palettes.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={palette.id === p.id}
                  onClick={() => setPalette(p)}
                  className={cn(
                    "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-[180ms]",
                    palette.id === p.id ? "border-ink bg-paper" : "border-line hover:bg-paper",
                  )}
                >
                  <span
                    aria-hidden
                    className="size-3.5 rounded-full border border-black/10"
                    style={{ background: p.accent }}
                  />
                  {p.name}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="space-y-2">
            <button
              type="button"
              aria-pressed={centered}
              onClick={() => setCentered((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-line bg-paper px-3 py-2.5 text-sm"
            >
              Centrar contenido
              <span aria-hidden className={cn("h-5 w-9 rounded-full p-0.5 transition-colors duration-[180ms]", centered ? "bg-accent" : "bg-line")}>
                <span className={cn("block size-4 rounded-full bg-paper transition-transform duration-[180ms]", centered && "translate-x-4")} />
              </span>
            </button>
            <button
              type="button"
              aria-pressed={showSocial}
              onClick={() => setShowSocial((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-line bg-paper px-3 py-2.5 text-sm"
            >
              Enlaces sociales
              <span aria-hidden className={cn("h-5 w-9 rounded-full p-0.5 transition-colors duration-[180ms]", showSocial ? "bg-accent" : "bg-line")}>
                <span className={cn("block size-4 rounded-full bg-paper transition-transform duration-[180ms]", showSocial && "translate-x-4")} />
              </span>
            </button>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            Así de directo será el editor completo: bloques, sin posicionamiento libre que rompa el diseño.
          </p>
        </div>

        <div className="flex items-center justify-center bg-paper/60 p-5 sm:p-8">
          <div
            className={cn(
              "w-full overflow-hidden rounded-2xl border border-line shadow-sm transition-[max-width] duration-[180ms]",
              mobile ? "max-w-[320px]" : "max-w-[560px]",
            )}
          >
            <div
              className={cn(
                "flex min-h-[340px] flex-col justify-center gap-3 p-8 transition-colors duration-[180ms]",
                centered ? "items-center text-center" : "items-start text-left",
              )}
              style={{ background: palette.bg, color: palette.ink }}
            >
              <span
                className="rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ background: palette.soft, color: palette.accent }}
              >
                Taller · Burgos
              </span>
              <p className="font-display text-3xl font-semibold leading-[1.08] tracking-tight">
                {headline || "Tu titular aquí"}
              </p>
              <p className="max-w-[38ch] text-sm opacity-75">
                Muebles que duran décadas, hechos a mano y sin prisa. Escríbeme y lo hablamos.
              </p>
              <span
                className="mt-1 rounded-full px-4 py-2 text-xs font-semibold"
                style={{ background: palette.accent, color: palette.bg }}
              >
                Pedir presupuesto
              </span>
              {showSocial && (
                <span className="mt-2 flex gap-1.5 opacity-60" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-2 rounded-full border" style={{ borderColor: palette.ink }} />
                  ))}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center">
        <p className="text-sm text-muted">Esto es una muestra. El editor completo ya funciona, sin registro.</p>
        <Link href="/editor?plantilla=taller&nuevo=1" className={buttonVariants({ size: "sm" })}>
          Abrir el editor
        </Link>
      </div>
    </div>
  );
}
