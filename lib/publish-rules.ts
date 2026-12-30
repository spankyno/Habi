import { plans, type PlanId } from "@/lib/config";
import { templates } from "@/lib/templates";
import { proBlockTypes, type SiteDocument } from "@/lib/site-schema";

/** Reglas de publicación compartidas por interfaz y servidor.
 *  El servidor siempre vuelve a comprobarlas: la interfaz solo avisa. */

export const reservedSlugs = new Set([
  "admin", "administrador", "api", "auth", "ayuda", "blog", "crear", "cuenta",
  "editor", "entrar", "habi", "licencia", "login", "mis-sitios", "oficial",
  "p", "precios", "privacidad", "registro", "soporte", "acerca-de", "www",
]);

export type PublishCheck =
  | { ok: true }
  | { ok: false; reason: string; needsPro?: boolean };

export function checkPublish(doc: SiteDocument, userPlan: PlanId): PublishCheck {
  if (!doc.slug || doc.slug.length < 3)
    return { ok: false, reason: "La dirección necesita al menos 3 caracteres." };
  if (reservedSlugs.has(doc.slug))
    return { ok: false, reason: "Esa dirección está reservada. Elige otra." };
  if (doc.blocks.length === 0)
    return { ok: false, reason: "Añade al menos un bloque antes de publicar." };
  if (userPlan === "free" && doc.blocks.some((b) => proBlockTypes.includes(b.type)))
    return {
      ok: false,
      needsPro: true,
      reason:
        "Tu página usa bloques Pro (formulario, mapa, calendario, pago o embed). Puedes seguir probándolos en el editor; para publicar necesitas el plan Pro o quitar esos bloques.",
    };
  // doc.plan lo envía el navegador: manda el catálogo de plantillas
  const templatePlan = templates.find((t) => t.id === doc.templateId)?.plan;
  if ((doc.plan === "pro" || templatePlan === "pro") && userPlan === "free")
    return {
      ok: false,
      needsPro: true,
      reason:
        "Esta plantilla es Pro. Puedes seguir editándola gratis; para publicarla necesitas el plan Pro o cambiar a una plantilla gratuita.",
    };
  const bytes = new Blob([JSON.stringify(doc)]).size;
  if (bytes > 3_000_000)
    return {
      ok: false,
      reason:
        "El sitio pesa demasiado, probablemente por imágenes incrustadas. Reduce su tamaño o usa URL de imagen.",
    };
  return { ok: true };
}

export function checkSiteLimit(currentCount: number, userPlan: PlanId): PublishCheck {
  const max = plans[userPlan].maxSites;
  if (currentCount >= max)
    return {
      ok: false,
      needsPro: userPlan === "free",
      reason: `Has alcanzado el límite de ${max} sitios de tu plan ${plans[userPlan].name}.`,
    };
  return { ok: true };
}
