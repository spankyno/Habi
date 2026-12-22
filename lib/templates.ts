export type Template = {
  id: string;
  name: string;
  use: string;
  plan: "free" | "pro";
  palette: { bg: string; ink: string; accent: string; soft: string };
  layout: "centrado" | "izquierda" | "editorial";
  headline: string;
  sub: string;
  cta: string;
};

/** Plantillas originales de Habi. Las 4 primeras son Free; el resto, Pro. */
export const templates: Template[] = [
  {
    id: "taller",
    name: "Taller",
    use: "Profesionales y oficios",
    plan: "free",
    palette: { bg: "#faf6ef", ink: "#292019", accent: "#a63d22", soft: "#efe3d3" },
    layout: "izquierda",
    headline: "Carpintería a medida en Burgos",
    sub: "Muebles que duran décadas, hechos a mano y sin prisa.",
    cta: "Pedir presupuesto",
  },
  {
    id: "tarjeta",
    name: "Tarjeta",
    use: "Enlaces personales",
    plan: "free",
    palette: { bg: "#f4f1ea", ink: "#1f2421", accent: "#38604c", soft: "#e2e8dd" },
    layout: "centrado",
    headline: "Lucía Ferrer",
    sub: "Diseñadora gráfica. Todo lo mío, en un solo enlace.",
    cta: "Ver portfolio",
  },
  {
    id: "estudio",
    name: "Estudio",
    use: "Portfolio y proyectos",
    plan: "free",
    palette: { bg: "#f7f5f2", ink: "#201d1a", accent: "#8a5a2b", soft: "#ece4d8" },
    layout: "editorial",
    headline: "Fotografía de espacios con luz natural",
    sub: "Reportajes para arquitectura e interiorismo en toda España.",
    cta: "Reservar sesión",
  },
  {
    id: "evento",
    name: "Evento",
    use: "Bodas, cursos y encuentros",
    plan: "free",
    palette: { bg: "#fbf3ec", ink: "#33241c", accent: "#b0522f", soft: "#f3dfcf" },
    layout: "centrado",
    headline: "Nos casamos el 12 de septiembre",
    sub: "Todo lo que necesitas saber: lugar, horario y confirmación.",
    cta: "Confirmar asistencia",
  },
  {
    id: "tienda",
    name: "Escaparate",
    use: "Producto y venta directa",
    plan: "pro",
    palette: { bg: "#f2f4ef", ink: "#20261f", accent: "#4c6440", soft: "#e0e7d8" },
    layout: "izquierda",
    headline: "Aceite de oliva de cosecha propia",
    sub: "Una sola finca, una sola variedad. Envío en 48 horas.",
    cta: "Comprar",
  },
  {
    id: "menu",
    name: "Carta",
    use: "Restaurantes y cafeterías",
    plan: "pro",
    palette: { bg: "#faf4e8", ink: "#2b2118", accent: "#96660f", soft: "#f0e3c8" },
    layout: "editorial",
    headline: "Cocina de mercado, carta corta",
    sub: "Menú del día de lunes a viernes. Reserva tu mesa.",
    cta: "Reservar",
  },
  {
    id: "curso",
    name: "Curso",
    use: "Formación y newsletter",
    plan: "pro",
    palette: { bg: "#eff2f2", ink: "#1d2626", accent: "#2f5d5d", soft: "#dbe5e5" },
    layout: "izquierda",
    headline: "Excel sin miedo, en cuatro semanas",
    sub: "Lecciones cortas, ejercicios reales y grupo de apoyo.",
    cta: "Apuntarme",
  },
  {
    id: "musica",
    name: "Directo",
    use: "Música y creadores",
    plan: "pro",
    palette: { bg: "#f6f0ee", ink: "#2a1e22", accent: "#8e3b4f", soft: "#ecd9dc" },
    layout: "centrado",
    headline: "Nuevo disco y gira de otoño",
    sub: "Escúchalo, mira las fechas y compra tu entrada.",
    cta: "Ver fechas",
  },
];

export function getTemplate(id: string | undefined): Template {
  return templates.find((t) => t.id === id) ?? templates[0];
}
