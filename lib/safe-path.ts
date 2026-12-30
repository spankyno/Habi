/** Ruta interna segura para redirigir tras iniciar sesión. Rechaza destinos
 *  externos, incluidos trucos como "/\\evil.com" o con tabuladores. */
export function safeNextPath(next: string | null, fallback = "/mis-sitios"): string {
  if (!next || !next.startsWith("/")) return fallback;
  const base = "https://habi.invalid";
  const url = new URL(next, base);
  const path = `${url.pathname}${url.search}${url.hash}`;
  return url.origin === base && !path.startsWith("//") ? path : fallback;
}
