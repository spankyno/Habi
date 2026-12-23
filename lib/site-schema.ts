import { z } from "zod";
import type { Template } from "@/lib/templates";

/**
 * Contenido de un sitio Habi: JSON versionado y validado con zod.
 * Este mismo esquema se usará en el servidor al guardar/publicar (fase 3);
 * nunca se acepta un documento que no pase por aquí.
 */

export const uid = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

const align = z.enum(["izquierda", "centro"]);
/** Tamaño por presets, sin píxeles: sencillez ante todo. Con valor por
 *  defecto para que los borradores de la fase 2 sigan siendo válidos. */
const blockSize = z.enum(["pequeno", "normal", "grande"]).default("normal");
export type BlockSize = z.infer<typeof blockSize>;
const spacing = z.enum(["compacto", "normal", "amplio"]);
const safeUrl = z
  .string()
  .max(2048)
  .refine(
    (v) => v === "" || /^(https?:\/\/|mailto:|tel:|#)/i.test(v),
    "URL no permitida",
  );
const imageSrc = z
  .string()
  .max(2_500_000)
  .refine(
    (v) => v === "" || /^https:\/\//i.test(v) || /^data:image\/(png|jpeg|webp|gif);base64,/i.test(v),
    "Imagen no permitida",
  );
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color no válido");

const base = { id: z.string().min(1).max(40), align, spacing };

export const blockSchema = z.discriminatedUnion("type", [
  z.object({
    ...base,
    type: z.literal("texto"),
    variant: z.enum(["titulo", "subtitulo", "parrafo", "cita"]),
    text: z.string().max(2000),
  }),
  z.object({
    ...base,
    type: z.literal("imagen"),
    size: blockSize,
    src: imageSrc,
    alt: z.string().max(200),
    caption: z.string().max(300),
    ratio: z.enum(["auto", "16/9", "4/3", "1/1"]),
    rounded: z.boolean(),
  }),
  z.object({
    ...base,
    type: z.literal("boton"),
    label: z.string().max(80),
    url: safeUrl,
    style: z.enum(["solido", "contorno", "suave"]),
  }),
  z.object({
    ...base,
    type: z.literal("social"),
    links: z
      .array(z.object({ id: z.string(), label: z.string().max(40), url: safeUrl }))
      .max(10),
  }),
  z.object({
    ...base,
    type: z.literal("separador"),
    style: z.enum(["linea", "puntos", "espacio"]),
  }),
  z.object({
    ...base,
    type: z.literal("contenedor"),
    size: blockSize,
    title: z.string().max(200),
    text: z.string().max(2000),
    tone: z.enum(["suave", "acento", "oscuro"]),
  }),
  z.object({
    ...base,
    type: z.literal("columnas"),
    size: blockSize,
    columns: z
      .array(z.object({ id: z.string(), title: z.string().max(120), text: z.string().max(1000) }))
      .min(2)
      .max(3),
  }),
  z.object({
    ...base,
    type: z.literal("galeria"),
    size: blockSize,
    images: z
      .array(z.object({ id: z.string(), src: imageSrc, alt: z.string().max(200) }))
      .max(12),
    columns: z.union([z.literal(2), z.literal(3)]),
  }),
  z.object({
    ...base,
    type: z.literal("video"),
    size: blockSize,
    url: safeUrl,
    title: z.string().max(200),
  }),
  // ── Bloques Pro (fase 4): se prueban en el editor, se piden al publicar ──
  z.object({
    ...base,
    type: z.literal("formulario"),
    variant: z.enum(["contacto", "newsletter"]),
    title: z.string().max(200),
    buttonLabel: z.string().max(60),
    successText: z.string().max(300),
  }),
  z.object({
    ...base,
    type: z.literal("mapa"),
    size: blockSize,
    place: z.string().max(200),
    lat: z.number().min(-90).max(90).nullable(),
    lng: z.number().min(-180).max(180).nullable(),
  }),
  z.object({
    ...base,
    type: z.literal("calendario"),
    size: blockSize,
    url: safeUrl,
    title: z.string().max(200),
  }),
  z.object({
    ...base,
    type: z.literal("pago"),
    label: z.string().max(80),
    url: safeUrl,
    note: z.string().max(200),
  }),
  z.object({
    ...base,
    type: z.literal("embed"),
    size: blockSize,
    url: safeUrl,
    title: z.string().max(200),
  }),
]);

/** Bloques que exigen plan Pro para publicar. */
export const proBlockTypes: Block["type"][] = [
  "formulario", "mapa", "calendario", "pago", "embed",
];

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];

export const siteStyleSchema = z.object({
  paletteId: z.string().max(40),
  bg: color,
  ink: color,
  accent: color,
  soft: color,
  fontPair: z.enum(["editorial", "moderna", "clasica"]),
  density: z.enum(["compacta", "normal", "amplia"]),
  width: z.enum(["estrecho", "normal", "ancho"]),
  pattern: z.enum(["ninguno", "puntos", "lineas"]),
});

export type SiteStyle = z.infer<typeof siteStyleSchema>;

export const siteDocumentSchema = z.object({
  version: z.literal(1),
  id: z.string().min(1).max(40),
  name: z.string().max(80),
  slug: z
    .string()
    .max(60)
    .regex(/^[a-z0-9-]*$/, "Solo minúsculas, números y guiones"),
  templateId: z.string().max(40),
  plan: z.enum(["free", "pro"]),
  seo: z.object({
    title: z.string().max(120),
    description: z.string().max(300),
  }),
  style: siteStyleSchema,
  blocks: z.array(blockSchema).max(60),
});

export type SiteDocument = z.infer<typeof siteDocumentSchema>;

export function parseSiteDocument(input: unknown) {
  return siteDocumentSchema.safeParse(input);
}

export const palettes: { id: string; name: string; bg: string; ink: string; accent: string; soft: string }[] = [
  { id: "arcilla", name: "Arcilla", bg: "#faf6ef", ink: "#292019", accent: "#a63d22", soft: "#efe3d3" },
  { id: "bosque", name: "Bosque", bg: "#f4f1ea", ink: "#1f2421", accent: "#38604c", soft: "#e2e8dd" },
  { id: "tinta", name: "Tinta", bg: "#f2f0ec", ink: "#1d1d22", accent: "#333a56", soft: "#e0e2ea" },
  { id: "oliva", name: "Oliva", bg: "#f2f4ef", ink: "#20261f", accent: "#4c6440", soft: "#e0e7d8" },
  { id: "miel", name: "Miel", bg: "#faf4e8", ink: "#2b2118", accent: "#96660f", soft: "#f0e3c8" },
  { id: "ciruela", name: "Ciruela", bg: "#f6f0ee", ink: "#2a1e22", accent: "#8e3b4f", soft: "#ecd9dc" },
  { id: "noche", name: "Noche", bg: "#1c1917", ink: "#f2eadf", accent: "#e08a6d", soft: "#33291f" },
  { id: "papel", name: "Papel", bg: "#ffffff", ink: "#1a1a1a", accent: "#111111", soft: "#eeeeee" },
];

export const fontPairs: Record<
  SiteStyle["fontPair"],
  { name: string; display: string; body: string }
> = {
  editorial: {
    name: "Editorial (Fraunces + Inter)",
    display: "var(--font-display), Georgia, serif",
    body: "var(--font-sans), system-ui, sans-serif",
  },
  moderna: {
    name: "Moderna (Inter)",
    display: "var(--font-sans), system-ui, sans-serif",
    body: "var(--font-sans), system-ui, sans-serif",
  },
  clasica: {
    name: "Clásica (Georgia)",
    display: "Georgia, 'Times New Roman', serif",
    body: "Georgia, 'Times New Roman', serif",
  },
};

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** URL de incrustación segura para YouTube/Vimeo, o null si no se reconoce. */
export function videoEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = u.searchParams.get("v") ?? u.pathname.match(/^\/(shorts|embed)\/([\w-]+)/)?.[2];
      return id && /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === "youtu.be") {
      const id = u.pathname.slice(1);
      return id && /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === "vimeo.com") {
      const id = u.pathname.match(/^\/(\d+)/)?.[1];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

/** URL incrustable segura (lista blanca), o null. Nunca iframe arbitrario. */
export function embedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    const host = u.hostname.replace(/^www\./, "");
    if (host === "openstreetmap.org" && u.pathname.startsWith("/export/embed.html"))
      return u.toString();
    if (host === "calendar.google.com" && u.pathname.startsWith("/calendar/embed"))
      return u.toString();
    if (host === "open.spotify.com" && u.pathname.startsWith("/embed/"))
      return u.toString();
    if (host === "w.soundcloud.com" && u.pathname.startsWith("/player"))
      return u.toString();
    return videoEmbedUrl(url);
  } catch {
    return null;
  }
}

/** URL de mapa OpenStreetMap a partir de coordenadas, o null. */
export function mapEmbedUrl(lat: number | null, lng: number | null): string | null {
  if (lat === null || lng === null) return null;
  const d = 0.01;
  const bbox = [lng - d, lat - d / 2, lng + d, lat + d / 2].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
}

/** Enlace de pago válido: solo Stripe Payment Links. */
export function isStripePaymentLink(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "buy.stripe.com";
  } catch {
    return false;
  }
}

export function createBlock(type: BlockType): Block {
  const baseFields = { id: uid(), align: "izquierda" as const, spacing: "normal" as const };
  switch (type) {
    case "texto":
      return { ...baseFields, type, variant: "parrafo", text: "Escribe aquí tu texto." };
    case "imagen":
      return { ...baseFields, type, size: "normal", src: "", alt: "", caption: "", ratio: "16/9", rounded: true };
    case "boton":
      return { ...baseFields, type, label: "Botón", url: "https://", style: "solido" };
    case "social":
      return {
        ...baseFields,
        type,
        links: [
          { id: uid(), label: "Instagram", url: "https://instagram.com/" },
          { id: uid(), label: "Web", url: "https://" },
        ],
      };
    case "separador":
      return { ...baseFields, type, style: "linea" };
    case "contenedor":
      return {
        ...baseFields,
        type,
        title: "Un apartado destacado",
        text: "Usa el contenedor para resaltar una idea, una oferta o un aviso.",
        tone: "suave",
        size: "normal",
      };
    case "columnas":
      return {
        ...baseFields,
        type,
        size: "normal",
        columns: [
          { id: uid(), title: "Primera columna", text: "Texto de la primera columna." },
          { id: uid(), title: "Segunda columna", text: "Texto de la segunda columna." },
        ],
      };
    case "galeria":
      return {
        ...baseFields,
        type,
        size: "normal",
        images: [
          { id: uid(), src: "", alt: "" },
          { id: uid(), src: "", alt: "" },
          { id: uid(), src: "", alt: "" },
        ],
        columns: 3,
      };
    case "video":
      return { ...baseFields, type, size: "normal", url: "", title: "Vídeo" };
    case "formulario":
      return {
        ...baseFields, type, variant: "contacto", title: "Escríbeme",
        buttonLabel: "Enviar", successText: "Gracias. Te responderé lo antes posible.",
      };
    case "mapa":
      return { ...baseFields, type, size: "normal", place: "", lat: null, lng: null };
    case "calendario":
      return { ...baseFields, type, size: "normal", url: "", title: "Calendario" };
    case "pago":
      return { ...baseFields, type, label: "Pagar con tarjeta", url: "", note: "Pago seguro con Stripe." };
    case "embed":
      return { ...baseFields, type, size: "normal", url: "", title: "Contenido incrustado" };
  }
}

export function templateToDocument(template: Template, siteName = ""): SiteDocument {
  const centered = template.layout === "centrado";
  const align = centered ? ("centro" as const) : ("izquierda" as const);
  const name = siteName.trim() || template.headline;
  return {
    version: 1,
    id: uid(),
    name,
    slug: slugify(name) || template.id,
    templateId: template.id,
    plan: template.plan,
    seo: { title: name, description: template.sub },
    style: {
      paletteId: "plantilla",
      bg: template.palette.bg,
      ink: template.palette.ink,
      accent: template.palette.accent,
      soft: template.palette.soft,
      fontPair: "editorial",
      density: "normal",
      width: "normal",
      pattern: "ninguno",
    },
    blocks: [
      { id: uid(), type: "texto", variant: "subtitulo", text: template.use.toUpperCase(), align, spacing: "compacto" },
      { id: uid(), type: "texto", variant: "titulo", text: template.headline, align, spacing: "normal" },
      { id: uid(), type: "texto", variant: "parrafo", text: template.sub, align, spacing: "normal" },
      { id: uid(), type: "boton", label: template.cta, url: "https://", style: "solido", align, spacing: "normal" },
      { id: uid(), type: "imagen", size: "normal", src: "", alt: "", caption: "", ratio: "16/9", rounded: true, align: "centro", spacing: "amplio" },
      {
        id: uid(),
        type: "columnas",
        size: "normal",
        align: "izquierda",
        spacing: "normal",
        columns: [
          { id: uid(), title: "Qué ofrezco", text: "Cuenta aquí lo esencial en dos o tres frases claras." },
          { id: uid(), title: "Cómo contactar", text: "Di cómo pueden escribirte o reservar, sin rodeos." },
        ],
      },
      {
        id: uid(),
        type: "social",
        align,
        spacing: "normal",
        links: [
          { id: uid(), label: "Instagram", url: "https://instagram.com/" },
          { id: uid(), label: "Correo", url: "mailto:hola@ejemplo.com" },
        ],
      },
    ],
  };
}
