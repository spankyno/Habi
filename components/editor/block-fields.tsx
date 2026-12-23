"use client";

import { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { embedUrl, isStripePaymentLink, uid, videoEmbedUrl, type Block } from "@/lib/site-schema";
import { imageFileToDataUrl } from "@/lib/image-file";
import { uploadImageDataUrl } from "@/lib/supabase/upload-image";
import { cn } from "@/lib/utils";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</span>
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink";

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-[180ms]",
              value === o.value ? "border-ink bg-ink text-paper" : "border-line hover:bg-surface",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ImagePicker({
  src,
  onChange,
  label = "Imagen",
}: {
  src: string;
  onChange: (src: string) => void;
  label?: string;
}) {
  const [error, setError] = useState("");
  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      const dataUrl = await imageFileToDataUrl(file);
      onChange((await uploadImageDataUrl(dataUrl)) ?? dataUrl);
      setError("");
    } catch {
      setError("No se pudo leer esa imagen. Prueba con un JPG o PNG.");
    }
  }
  return (
    <div className="space-y-2">
      <Field label={`${label} (URL)`}>
        <input
          className={inputClass}
          value={src.startsWith("data:") ? "" : src}
          placeholder={src.startsWith("data:") ? "Imagen subida desde tu dispositivo" : "https://…"}
          onChange={(e) => onChange(e.target.value)}
        />
      </Field>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs font-medium transition-colors duration-[180ms] hover:bg-surface">
        <Upload aria-hidden className="size-3.5" /> Subir desde el dispositivo
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
      </label>
      {src && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="ml-2 text-xs font-medium text-accent underline-offset-4 hover:underline"
        >
          Quitar imagen
        </button>
      )}
      {error && (
        <p role="alert" className="text-xs text-accent">
          {error}
        </p>
      )}
      <p className="text-xs text-muted">Se reduce en tu navegador; con sesión se sube a tu almacenamiento, sin sesión queda en el borrador local.</p>
    </div>
  );
}

export function BlockFields({
  block,
  onChange,
}: {
  block: Block;
  onChange: (block: Block) => void;
}) {
  const set = (patch: Partial<Block>) => onChange({ ...block, ...patch } as Block);

  return (
    <div className="space-y-5">
      {block.type === "texto" && (
        <>
          <Segmented
            label="Tipo de texto"
            value={block.variant}
            onChange={(variant) => set({ variant })}
            options={[
              { value: "titulo", label: "Titular" },
              { value: "subtitulo", label: "Antetítulo" },
              { value: "parrafo", label: "Párrafo" },
              { value: "cita", label: "Cita" },
            ]}
          />
          <Field label="Texto">
            <textarea
              className={inputClass}
              rows={block.variant === "parrafo" ? 5 : 3}
              value={block.text}
              maxLength={2000}
              onChange={(e) => set({ text: e.target.value })}
            />
          </Field>
        </>
      )}

      {block.type === "imagen" && (
        <>
          <ImagePicker src={block.src} onChange={(src) => set({ src })} />
          <Field label="Texto alternativo (accesibilidad)">
            <input className={inputClass} value={block.alt} maxLength={200} onChange={(e) => set({ alt: e.target.value })} />
          </Field>
          <Field label="Pie de foto (opcional)">
            <input className={inputClass} value={block.caption} maxLength={300} onChange={(e) => set({ caption: e.target.value })} />
          </Field>
          <Segmented
            label="Proporción"
            value={block.ratio}
            onChange={(ratio) => set({ ratio })}
            options={[
              { value: "auto", label: "Original" },
              { value: "16/9", label: "16:9" },
              { value: "4/3", label: "4:3" },
              { value: "1/1", label: "Cuadrada" },
            ]}
          />
          <Segmented
            label="Esquinas"
            value={block.rounded ? "redondas" : "rectas"}
            onChange={(v) => set({ rounded: v === "redondas" })}
            options={[
              { value: "redondas", label: "Redondeadas" },
              { value: "rectas", label: "Rectas" },
            ]}
          />
        </>
      )}

      {block.type === "boton" && (
        <>
          <Field label="Texto del botón">
            <input className={inputClass} value={block.label} maxLength={80} onChange={(e) => set({ label: e.target.value })} />
          </Field>
          <Field label="Enlace">
            <input className={inputClass} value={block.url} placeholder="https://… o mailto:…" onChange={(e) => set({ url: e.target.value })} />
          </Field>
          <Segmented
            label="Estilo"
            value={block.style}
            onChange={(style) => set({ style })}
            options={[
              { value: "solido", label: "Sólido" },
              { value: "contorno", label: "Contorno" },
              { value: "suave", label: "Suave" },
            ]}
          />
        </>
      )}

      {block.type === "social" && (
        <div className="space-y-3">
          {block.links.map((link) => (
            <div key={link.id} className="rounded-2xl border border-line p-3">
              <div className="flex gap-2">
                <input
                  aria-label="Nombre del enlace"
                  className={inputClass}
                  value={link.label}
                  maxLength={40}
                  placeholder="Instagram"
                  onChange={(e) =>
                    set({ links: block.links.map((l) => (l.id === link.id ? { ...l, label: e.target.value } : l)) })
                  }
                />
                <button
                  type="button"
                  aria-label={`Borrar enlace ${link.label || ""}`}
                  className="shrink-0 rounded-xl border border-line px-2.5 hover:bg-surface"
                  onClick={() => set({ links: block.links.filter((l) => l.id !== link.id) })}
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
              <input
                aria-label="URL del enlace"
                className={cn(inputClass, "mt-2")}
                value={link.url}
                placeholder="https://…"
                onChange={(e) =>
                  set({ links: block.links.map((l) => (l.id === link.id ? { ...l, url: e.target.value } : l)) })
                }
              />
            </div>
          ))}
          {block.links.length < 10 && (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline"
              onClick={() => set({ links: [...block.links, { id: uid(), label: "", url: "https://" }] })}
            >
              <Plus aria-hidden className="size-4" /> Añadir enlace
            </button>
          )}
        </div>
      )}

      {block.type === "separador" && (
        <Segmented
          label="Estilo"
          value={block.style}
          onChange={(style) => set({ style })}
          options={[
            { value: "linea", label: "Línea" },
            { value: "puntos", label: "Puntos" },
            { value: "espacio", label: "Espacio" },
          ]}
        />
      )}

      {block.type === "contenedor" && (
        <>
          <Field label="Título">
            <input className={inputClass} value={block.title} maxLength={200} onChange={(e) => set({ title: e.target.value })} />
          </Field>
          <Field label="Texto">
            <textarea className={inputClass} rows={4} value={block.text} maxLength={2000} onChange={(e) => set({ text: e.target.value })} />
          </Field>
          <Segmented
            label="Tono"
            value={block.tone}
            onChange={(tone) => set({ tone })}
            options={[
              { value: "suave", label: "Suave" },
              { value: "acento", label: "Acento" },
              { value: "oscuro", label: "Oscuro" },
            ]}
          />
        </>
      )}

      {block.type === "columnas" && (
        <div className="space-y-3">
          <Segmented
            label="Número de columnas"
            value={String(block.columns.length)}
            onChange={(v) => {
              const n = Number(v);
              const columns = [...block.columns];
              while (columns.length < n)
                columns.push({ id: uid(), title: "Nueva columna", text: "Texto de la columna." });
              set({ columns: columns.slice(0, n) });
            }}
            options={[
              { value: "2", label: "2" },
              { value: "3", label: "3" },
            ]}
          />
          {block.columns.map((col, i) => (
            <div key={col.id} className="rounded-2xl border border-line p-3">
              <Field label={`Columna ${i + 1}: título`}>
                <input
                  className={inputClass}
                  value={col.title}
                  maxLength={120}
                  onChange={(e) =>
                    set({ columns: block.columns.map((c) => (c.id === col.id ? { ...c, title: e.target.value } : c)) })
                  }
                />
              </Field>
              <div className="mt-3">
                <Field label="Texto">
                  <textarea
                    className={inputClass}
                    rows={3}
                    value={col.text}
                    maxLength={1000}
                    onChange={(e) =>
                      set({ columns: block.columns.map((c) => (c.id === col.id ? { ...c, text: e.target.value } : c)) })
                    }
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      )}

      {block.type === "galeria" && (
        <div className="space-y-4">
          <Segmented
            label="Columnas"
            value={String(block.columns)}
            onChange={(v) => set({ columns: Number(v) as 2 | 3 })}
            options={[
              { value: "2", label: "2" },
              { value: "3", label: "3" },
            ]}
          />
          {block.images.map((img, i) => (
            <div key={img.id} className="rounded-2xl border border-line p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium">Imagen {i + 1}</p>
                <button
                  type="button"
                  aria-label={`Borrar imagen ${i + 1} de la galería`}
                  className="rounded-lg border border-line p-1.5 hover:bg-surface"
                  onClick={() => set({ images: block.images.filter((x) => x.id !== img.id) })}
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
              <ImagePicker
                label={`Imagen ${i + 1}`}
                src={img.src}
                onChange={(src) =>
                  set({ images: block.images.map((x) => (x.id === img.id ? { ...x, src } : x)) })
                }
              />
              <div className="mt-2">
                <Field label="Texto alternativo">
                  <input
                    className={inputClass}
                    value={img.alt}
                    maxLength={200}
                    onChange={(e) =>
                      set({ images: block.images.map((x) => (x.id === img.id ? { ...x, alt: e.target.value } : x)) })
                    }
                  />
                </Field>
              </div>
            </div>
          ))}
          {block.images.length < 12 && (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline"
              onClick={() => set({ images: [...block.images, { id: uid(), src: "", alt: "" }] })}
            >
              <Plus aria-hidden className="size-4" /> Añadir imagen
            </button>
          )}
        </div>
      )}

      {block.type === "video" && (
        <>
          <Field label="URL de YouTube o Vimeo">
            <input
              className={inputClass}
              value={block.url}
              placeholder="https://www.youtube.com/watch?v=…"
              onChange={(e) => set({ url: e.target.value })}
            />
          </Field>
          {block.url && !videoEmbedUrl(block.url) && (
            <p role="alert" className="text-xs text-accent">
              Esa URL no se reconoce como vídeo de YouTube o Vimeo.
            </p>
          )}
          <Field label="Título del vídeo (accesibilidad)">
            <input className={inputClass} value={block.title} maxLength={200} onChange={(e) => set({ title: e.target.value })} />
          </Field>
        </>
      )}

      {block.type === "formulario" && (
        <>
          <Segmented
            label="Tipo de formulario"
            value={block.variant}
            onChange={(variant) => set({ variant })}
            options={[
              { value: "contacto", label: "Contacto" },
              { value: "newsletter", label: "Newsletter" },
            ]}
          />
          <Field label="Título">
            <input className={inputClass} value={block.title} maxLength={200} onChange={(e) => set({ title: e.target.value })} />
          </Field>
          <Field label="Texto del botón">
            <input className={inputClass} value={block.buttonLabel} maxLength={60} onChange={(e) => set({ buttonLabel: e.target.value })} />
          </Field>
          <Field label="Mensaje al enviar">
            <input className={inputClass} value={block.successText} maxLength={300} onChange={(e) => set({ successText: e.target.value })} />
          </Field>
          <p className="text-xs leading-relaxed text-muted">
            Los envíos llegan a «Mis sitios → Envíos». Incluye consentimiento RGPD y antispam.
          </p>
        </>
      )}

      {block.type === "mapa" && (
        <>
          <Field label="Lugar (texto visible)">
            <input className={inputClass} value={block.place} maxLength={200} placeholder="Calle Mayor 1, Burgos" onChange={(e) => set({ place: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Latitud">
              <input className={inputClass} inputMode="decimal" value={block.lat ?? ""} placeholder="42.3409"
                onChange={(e) => set({ lat: e.target.value === "" ? null : Number(e.target.value.replace(",", ".")) })} />
            </Field>
            <Field label="Longitud">
              <input className={inputClass} inputMode="decimal" value={block.lng ?? ""} placeholder="-3.6997"
                onChange={(e) => set({ lng: e.target.value === "" ? null : Number(e.target.value.replace(",", ".")) })} />
            </Field>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            Busca tu lugar en openstreetmap.org, clic derecho → «Mostrar dirección»: las
            coordenadas salen en la URL. Mapa © OpenStreetMap.
          </p>
        </>
      )}

      {(block.type === "calendario" || block.type === "embed") && (
        <>
          <Field label={block.type === "calendario" ? "URL de incrustación de Google Calendar" : "URL a incrustar"}>
            <input className={inputClass} value={block.url}
              placeholder={block.type === "calendario" ? "https://calendar.google.com/calendar/embed?src=…" : "https://open.spotify.com/embed/…"}
              onChange={(e) => set({ url: e.target.value })} />
          </Field>
          {block.url && !embedUrl(block.url) && (
            <p role="alert" className="text-xs text-accent">
              Esa URL no está en la lista permitida (Google Calendar, OpenStreetMap, Spotify,
              SoundCloud, YouTube o Vimeo).
            </p>
          )}
          <Field label="Título (accesibilidad)">
            <input className={inputClass} value={block.title} maxLength={200} onChange={(e) => set({ title: e.target.value })} />
          </Field>
        </>
      )}

      {block.type === "pago" && (
        <>
          <Field label="Texto del botón">
            <input className={inputClass} value={block.label} maxLength={80} onChange={(e) => set({ label: e.target.value })} />
          </Field>
          <Field label="Enlace de pago de Stripe">
            <input className={inputClass} value={block.url} placeholder="https://buy.stripe.com/…"
              onChange={(e) => set({ url: e.target.value })} />
          </Field>
          {block.url && !isStripePaymentLink(block.url) && (
            <p role="alert" className="text-xs text-accent">
              Debe ser un enlace de pago de Stripe (buy.stripe.com). Se crea en tu panel de
              Stripe → Payment Links, sin código.
            </p>
          )}
          <Field label="Nota bajo el botón">
            <input className={inputClass} value={block.note} maxLength={200} onChange={(e) => set({ note: e.target.value })} />
          </Field>
        </>
      )}

      {"size" in block && (
        <Segmented
          label="Tamaño"
          value={block.size}
          onChange={(size) => set({ size })}
          options={[
            { value: "pequeno", label: "Pequeño" },
            { value: "normal", label: "Normal" },
            { value: "grande", label: "Grande" },
          ]}
        />
      )}

      <div className="grid grid-cols-2 gap-4 border-t border-line pt-5">
        <Segmented
          label="Alineación"
          value={block.align}
          onChange={(align) => set({ align })}
          options={[
            { value: "izquierda", label: "Izquierda" },
            { value: "centro", label: "Centro" },
          ]}
        />
        <Segmented
          label="Espaciado"
          value={block.spacing}
          onChange={(spacing) => set({ spacing })}
          options={[
            { value: "compacto", label: "Poco" },
            { value: "normal", label: "Normal" },
            { value: "amplio", label: "Mucho" },
          ]}
        />
      </div>
    </div>
  );
}
