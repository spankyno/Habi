/**
 * Configuración central de Habi.
 * Precios, límites y enlaces se cambian aquí, en un solo sitio.
 * En la fase 3 estos límites se validarán también en el servidor;
 * nunca basta con ocultarlos en la interfaz.
 */
export const siteConfig = {
  name: "Habi",
  claim: "Tu página, en una tarde. Sin código.",
  description:
    "Habi es un creador de sitios web de una sola página, sin código: elige una plantilla, edítala en minutos y publica tu URL. Gratis para empezar, sin registro ni tarjeta.",
  // Dominio actual en Vercel (cuenta gratuita). Si llega un dominio propio,
  // se define NEXT_PUBLIC_SITE_URL en Vercel y manda sobre este valor.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://habi-unera.vercel.app",
  author: "Aitor Sánchez Gutiérrez",
  links: {
    blog: "https://aitorsanchez.pages.dev/",
    hub: "https://aitorhub.vercel.app/",
    contacto: "https://aitorsanchez.pages.dev/contacto/",
  },
} as const;

export const plans = {
  free: {
    id: "free",
    name: "Free",
    priceMonthly: 0,
    priceYearly: 0,
    maxSites: 3,
    watermark: true,
    customDomain: false,
  },
  pro: {
    id: "pro",
    name: "Pro",
    /** Precio configurable: cambia estos dos números y toda la web se actualiza. */
    priceMonthly: 6,
    priceYearly: 60,
    /** Límite razonable y configurable: generoso para una persona o un estudio pequeño, sin abrir la puerta al abuso. */
    maxSites: 25,
    watermark: false,
    customDomain: true,
  },
} as const;

export type PlanId = keyof typeof plans;

/** Precio mensual equivalente cuando se paga el año completo. */
export function monthlyEquivalent(plan: (typeof plans)[PlanId]): number {
  return plan.priceYearly === 0 ? 0 : plan.priceYearly / 12;
}

export function formatPrice(euros: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(euros) ? 0 : 2,
  }).format(euros);
}
