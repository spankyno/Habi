/**
 * Textos de la interfaz. Español por defecto; para añadir un idioma,
 * copia este archivo (en.ts, ca.ts…), traduce los valores y regístralo
 * en lib/i18n/index.ts. Ningún texto visible debería ir suelto en un componente.
 */
export const es = {
  nav: {
    plantillas: "Plantillas",
    comoFunciona: "Cómo funciona",
    precios: "Precios",
    acercaDe: "Acerca de",
    crearGratis: "Crear gratis",
    abrirMenu: "Abrir menú",
    cerrarMenu: "Cerrar menú",
    temaClaro: "Cambiar a modo claro",
    temaOscuro: "Cambiar a modo oscuro",
  },
  hero: {
    kicker: "Creador de páginas sin código",
    titulo: "Tu página, en una tarde. Sin código.",
    texto:
      "Elige una plantilla, cambia los textos y publica. Sin registro para probar, sin tarjeta y sin pelearte con un editor infinito: bloques que siempre se ven bien.",
    nota: "Gratis para empezar · Sin registro · Publicas en menos de 5 minutos",
    verEjemplos: "Ver ejemplos",
  },
  footer: {
    acercaDe: "Acerca de",
    blog: "Blog",
    hub: "Aitor Hub",
    contacto: "Contacto",
    privacidad: "Privacidad",
    licencia: "Licencia",
    copyright: "Autor: Aitor Sánchez Gutiérrez. © 2026 - Todos los derechos reservados.",
  },
} as const;

export type Dictionary = typeof es;
