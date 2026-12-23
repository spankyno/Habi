import Link from "next/link";
import { ImageIcon, Play } from "lucide-react";
import {
  embedUrl,
  fontPairs,
  isStripePaymentLink,
  mapEmbedUrl,
  videoEmbedUrl,
  type Block,
  type SiteDocument,
} from "@/lib/site-schema";
import { cn } from "@/lib/utils";
import { FormBlock } from "@/components/form-block";

/**
 * Pinta un sitio Habi desde su JSON. Es el mismo componente que servirá
 * las páginas publicadas (fase 3), con la marca de agua insertada aquí
 * al renderizar para el plan Free.
 */

const densityGap = { compacta: "gap-4", normal: "gap-7", amplia: "gap-11" } as const;
const widthClass = { estrecho: "max-w-xl", normal: "max-w-2xl", ancho: "max-w-4xl" } as const;
const spacingClass = { compacto: "py-1", normal: "py-2.5", amplio: "py-6" } as const;

function safeHref(url: string): string {
  return /^(https?:\/\/|mailto:|tel:|#)/i.test(url) ? url : "#";
}

export function SiteRenderer({
  doc,
  editing = false,
  blockWrapper,
}: {
  doc: SiteDocument;
  editing?: boolean;
  /** En el editor envuelve cada bloque (selección, arrastrar); al publicar no se usa. */
  blockWrapper?: (block: Block, node: React.ReactNode) => React.ReactNode;
}) {
  const s = doc.style;
  const fonts = fontPairs[s.fontPair];
  const pattern =
    s.pattern === "puntos"
      ? {
          backgroundImage: `radial-gradient(${s.soft} 1.6px, transparent 1.6px)`,
          backgroundSize: "22px 22px",
        }
      : s.pattern === "lineas"
        ? {
            backgroundImage: `repeating-linear-gradient(0deg, ${s.soft} 0 1px, transparent 1px 28px)`,
          }
        : {};

  return (
    <div
      className="min-h-full w-full overflow-x-clip transition-colors duration-[180ms]"
      style={{ background: s.bg, color: s.ink, fontFamily: fonts.body, ...pattern }}
    >
      <div className={cn("mx-auto flex w-full flex-col px-6 py-12 sm:px-10", widthClass[s.width], densityGap[s.density])}>
        {doc.blocks.map((block) => {
          const node = <BlockView block={block} doc={doc} editing={editing} />;
          return blockWrapper ? (
            <div key={block.id}>{blockWrapper(block, node)}</div>
          ) : (
            <div key={block.id}>{node}</div>
          );
        })}
        {doc.blocks.length === 0 && (
          <p className="py-16 text-center opacity-60">
            Página en blanco. Añade tu primer bloque con el botón «+».
          </p>
        )}
        {doc.plan === "free" && (
          <footer className="pt-10 text-center text-xs opacity-60">
            Hecho con{" "}
            <Link href="/" className="font-semibold underline-offset-4 hover:underline" onClick={editing ? (e) => e.preventDefault() : undefined}>
              Habi
            </Link>
          </footer>
        )}
      </div>
    </div>
  );
}

function BlockView({ block, doc, editing }: { block: Block; doc: SiteDocument; editing: boolean }) {
  const node = <BlockContent block={block} doc={doc} editing={editing} />;
  if (!("size" in block)) return node;
  // Presets de tamaño: pequeño centrado, normal al ancho del contenido y
  // grande a sangre hasta el borde de la página. Sin píxeles que romper.
  const style: React.CSSProperties =
    block.size === "pequeno"
      ? { width: "62%", marginInline: "auto" }
      : block.size === "grande"
        ? { width: "calc(100% + 3rem)", marginLeft: "-1.5rem" }
        : { width: "100%" };
  return <div style={style}>{node}</div>;
}

function BlockContent({ block, doc, editing }: { block: Block; doc: SiteDocument; editing: boolean }) {
  const s = doc.style;
  const fonts = fontPairs[s.fontPair];
  const alignClass = block.align === "centro" ? "text-center items-center" : "text-left items-start";
  const wrap = cn("flex w-full flex-col", alignClass, spacingClass[block.spacing]);
  const prevent = editing ? (e: React.MouseEvent) => e.preventDefault() : undefined;

  switch (block.type) {
    case "texto": {
      if (block.variant === "titulo")
        return (
          <div className={wrap}>
            <h1
              className="text-[clamp(2rem,6vw,3.4rem)] font-semibold leading-[1.05] tracking-tight"
              style={{ fontFamily: fonts.display }}
            >
              {block.text || "Titular"}
            </h1>
          </div>
        );
      if (block.variant === "subtitulo")
        return (
          <div className={wrap}>
            <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: s.accent }}>
              {block.text}
            </p>
          </div>
        );
      if (block.variant === "cita")
        return (
          <div className={wrap}>
            <blockquote
              className="max-w-[36ch] text-2xl font-medium leading-snug"
              style={{ fontFamily: fonts.display }}
            >
              «{block.text}»
            </blockquote>
          </div>
        );
      return (
        <div className={wrap}>
          <p className="max-w-[62ch] whitespace-pre-line text-base leading-relaxed opacity-85">{block.text}</p>
        </div>
      );
    }
    case "imagen":
      return (
        <figure className={wrap}>
          {block.src ? (
            // eslint-disable-next-line @next/next/no-img-element -- imágenes del usuario (URL o data URL local)
            <img
              src={block.src}
              alt={block.alt}
              loading="lazy"
              decoding="async"
              className={cn("w-full object-cover", block.rounded && "rounded-2xl")}
              style={block.ratio !== "auto" ? { aspectRatio: block.ratio.replace("/", " / ") } : undefined}
            />
          ) : (
            <div
              className={cn("flex w-full flex-col items-center justify-center gap-2 py-14 opacity-70", block.rounded && "rounded-2xl")}
              style={{ background: s.soft, color: s.accent }}
              aria-label="Espacio para una imagen"
            >
              <ImageIcon aria-hidden className="size-8" />
              <span className="text-sm font-medium">Tu imagen aquí</span>
            </div>
          )}
          {block.caption && <figcaption className="mt-2 text-sm opacity-70">{block.caption}</figcaption>}
        </figure>
      );
    case "boton": {
      const styles =
        block.style === "solido"
          ? { background: s.accent, color: s.bg }
          : block.style === "suave"
            ? { background: s.soft, color: s.accent }
            : { border: `1.5px solid ${s.accent}`, color: s.accent };
      return (
        <div className={wrap}>
          <a
            href={safeHref(block.url)}
            rel="ugc nofollow noopener noreferrer"
            onClick={prevent}
            className="inline-block rounded-full px-6 py-3 text-sm font-semibold transition-opacity duration-[180ms] hover:opacity-90"
            style={styles}
          >
            {block.label || "Botón"}
          </a>
        </div>
      );
    }
    case "social":
      return (
        <div className={wrap}>
          <ul className={cn("flex flex-wrap gap-2", block.align === "centro" && "justify-center")}>
            {block.links.map((l) => (
              <li key={l.id}>
                <a
                  href={safeHref(l.url)}
                  rel="ugc nofollow noopener noreferrer"
                  onClick={prevent}
                  className="inline-block rounded-full border px-4 py-2 text-sm font-medium transition-opacity duration-[180ms] hover:opacity-80"
                  style={{ borderColor: s.soft, background: s.soft, color: s.ink }}
                >
                  {l.label || "Enlace"}
                </a>
              </li>
            ))}
          </ul>
        </div>
      );
    case "separador":
      return (
        <div className={wrap} aria-hidden>
          {block.style === "linea" && <hr className="w-full border-0 border-t" style={{ borderColor: s.soft }} />}
          {block.style === "puntos" && (
            <span className="flex gap-2" style={{ color: s.accent }}>
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 rounded-full bg-current" />
              ))}
            </span>
          )}
          {block.style === "espacio" && <span className="h-8" />}
        </div>
      );
    case "contenedor": {
      const tones = {
        suave: { background: s.soft, color: s.ink },
        acento: { background: s.accent, color: s.bg },
        oscuro: { background: s.ink, color: s.bg },
      } as const;
      return (
        <div className={wrap}>
          <section className="w-full rounded-3xl p-7 sm:p-9" style={tones[block.tone]}>
            {block.title && (
              <h2 className="text-2xl font-semibold tracking-tight" style={{ fontFamily: fonts.display }}>
                {block.title}
              </h2>
            )}
            {block.text && <p className="mt-3 whitespace-pre-line leading-relaxed opacity-90">{block.text}</p>}
          </section>
        </div>
      );
    }
    case "columnas":
      return (
        <div className={wrap}>
          <div
            className={cn(
              "grid w-full gap-7",
              block.columns.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
            )}
          >
            {block.columns.map((c) => (
              <section key={c.id} className="border-t-2 pt-4" style={{ borderColor: s.accent }}>
                <h2 className="text-lg font-semibold" style={{ fontFamily: fonts.display }}>
                  {c.title}
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed opacity-85">{c.text}</p>
              </section>
            ))}
          </div>
        </div>
      );
    case "galeria":
      return (
        <div className={wrap}>
          <div className={cn("grid w-full gap-3", block.columns === 3 ? "grid-cols-3" : "grid-cols-2")}>
            {block.images.map((img) =>
              img.src ? (
                // eslint-disable-next-line @next/next/no-img-element -- imágenes del usuario
                <img
                  key={img.id}
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ) : (
                <div
                  key={img.id}
                  className="flex aspect-square w-full items-center justify-center rounded-xl opacity-70"
                  style={{ background: s.soft, color: s.accent }}
                  aria-label="Espacio para una imagen de la galería"
                >
                  <ImageIcon aria-hidden className="size-6" />
                </div>
              ),
            )}
          </div>
        </div>
      );
    case "video": {
      const embed = videoEmbedUrl(block.url);
      return (
        <div className={wrap}>
          {embed ? (
            <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
              <iframe
                src={embed}
                title={block.title || "Vídeo"}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                referrerPolicy="strict-origin-when-cross-origin"
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <div
              className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl opacity-80"
              style={{ background: s.ink, color: s.bg }}
            >
              <Play aria-hidden className="size-9" />
              <span className="px-4 text-center text-sm">
                Pega la URL de un vídeo de YouTube o Vimeo en el panel
              </span>
            </div>
          )}
        </div>
      );
    }
    case "formulario":
      return (
        <div className={wrap}>
          <FormBlock
            slug={doc.slug}
            blockId={block.id}
            variant={block.variant}
            title={block.title}
            buttonLabel={block.buttonLabel}
            successText={block.successText}
            accent={s.accent}
            ink={s.ink}
            bg={s.bg}
            soft={s.soft}
            editing={editing}
          />
        </div>
      );
    case "mapa": {
      const src = mapEmbedUrl(block.lat, block.lng);
      return (
        <div className={wrap}>
          {src ? (
            <iframe
              src={src}
              title={block.place ? `Mapa: ${block.place}` : "Mapa"}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-popups"
              referrerPolicy="strict-origin-when-cross-origin"
              className="aspect-[16/10] w-full rounded-2xl border-0"
            />
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center rounded-2xl px-4 text-center text-sm opacity-80" style={{ background: s.soft }}>
              Escribe el lugar y sus coordenadas en el panel para ver el mapa
            </div>
          )}
          {block.place && <p className="mt-2 text-sm opacity-70">{block.place}</p>}
        </div>
      );
    }
    case "calendario":
    case "embed": {
      const src = embedUrl(block.url);
      return (
        <div className={wrap}>
          {src ? (
            <iframe
              src={src}
              title={block.title}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
              referrerPolicy="strict-origin-when-cross-origin"
              className="aspect-[16/10] w-full rounded-2xl border-0"
              style={{ background: s.soft }}
            />
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center rounded-2xl px-4 text-center text-sm opacity-80" style={{ background: s.soft }}>
              {block.type === "calendario"
                ? "Pega la URL de incrustación de tu Google Calendar en el panel"
                : "Pega una URL de Spotify, SoundCloud, OpenStreetMap, Google Calendar, YouTube o Vimeo"}
            </div>
          )}
        </div>
      );
    }
    case "pago": {
      const valid = isStripePaymentLink(block.url);
      return (
        <div className={wrap}>
          <a
            href={valid ? block.url : "#"}
            rel="noopener noreferrer"
            onClick={editing || !valid ? (e) => e.preventDefault() : undefined}
            className="inline-block rounded-full px-6 py-3 text-sm font-semibold"
            style={{ background: s.accent, color: s.bg }}
          >
            {block.label}
          </a>
          <p className="mt-2 text-xs opacity-70">
            {valid ? block.note : "Pega tu enlace de pago de Stripe (buy.stripe.com) en el panel"}
          </p>
        </div>
      );
    }
  }
}
