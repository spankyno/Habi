"use client";

import { useRef, useState } from "react";

/** Formulario público (contacto o newsletter) de una página Pro.
 *  Antispam: campo trampa invisible + tiempo mínimo de relleno,
 *  consentimiento expreso obligatorio (RGPD). */
export function FormBlock({
  slug,
  blockId,
  variant,
  title,
  buttonLabel,
  successText,
  accent,
  ink,
  bg,
  soft,
  editing,
}: {
  slug: string;
  blockId: string;
  variant: "contacto" | "newsletter";
  title: string;
  buttonLabel: string;
  successText: string;
  accent: string;
  ink: string;
  bg: string;
  soft: string;
  editing: boolean;
}) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const startedAt = useRef(Date.now());

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (editing) return;
    const form = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    const res = await fetch("/api/formularios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        blockId,
        variant,
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        message: String(form.get("message") ?? ""),
        consent: form.get("consent") === "on",
        website: String(form.get("website") ?? ""),
        elapsedMs: Date.now() - startedAt.current,
      }),
    }).catch(() => null);
    if (res?.ok) {
      setState("done");
      return;
    }
    const data = res ? ((await res.json().catch(() => null)) as { error?: string } | null) : null;
    setError(data?.error ?? "No se pudo enviar. Inténtalo de nuevo.");
    setState("error");
  }

  const inputStyle = {
    background: bg,
    color: ink,
    border: `1px solid ${soft}`,
  } as const;
  const inputClass = "w-full rounded-xl px-3.5 py-2.5 text-sm outline-none";

  if (state === "done")
    return (
      <div className="rounded-3xl p-6 text-center" style={{ background: soft }} role="status">
        <p className="font-medium">{successText}</p>
      </div>
    );

  return (
    <form
      onSubmit={(e) => void submit(e)}
      className="rounded-3xl p-6"
      style={{ background: soft }}
      aria-label={title}
    >
      <p className="font-display text-2xl font-semibold">{title}</p>
      <div className="mt-4 space-y-3">
        {variant === "contacto" && (
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] opacity-70">Nombre</span>
            <input name="name" required maxLength={120} className={inputClass} style={inputStyle} autoComplete="name" />
          </label>
        )}
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] opacity-70">Correo</span>
          <input name="email" type="email" required maxLength={200} className={inputClass} style={inputStyle} autoComplete="email" />
        </label>
        {variant === "contacto" && (
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] opacity-70">Mensaje</span>
            <textarea name="message" required maxLength={3000} rows={4} className={inputClass} style={inputStyle} />
          </label>
        )}
        {/* Campo trampa: invisible para personas, tentador para robots */}
        <label className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden>
          Tu web
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <label className="flex items-start gap-2 text-xs leading-relaxed opacity-80">
          <input name="consent" type="checkbox" required className="mt-0.5" />
          <span>
            Acepto que se traten mis datos para responder a este mensaje, conforme a la política de
            privacidad de esta página.
          </span>
        </label>
        <button
          type="submit"
          disabled={state === "sending" || editing}
          className="w-full rounded-full px-5 py-3 text-sm font-semibold transition-opacity disabled:opacity-60"
          style={{ background: accent, color: bg }}
        >
          {editing ? `${buttonLabel} (vista previa)` : state === "sending" ? "Enviando…" : buttonLabel}
        </button>
        {state === "error" && (
          <p role="alert" className="text-sm" style={{ color: accent }}>
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
