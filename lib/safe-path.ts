/**
 * Ruta interna segura para redirecciones tras login.
 * Rechaza URLs absolutas, protocol-relative (//dominio), barras invertidas
 * (/\dominio, que algunos navegadores tratan como //) y caracteres de control.
 */
export function safeInternalPath(next: string | null | undefined, fallback = "/mis-sitios"): string {
  if (!next) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(next)) return fallback;
  try {
    const url = new URL(next, "https://habi.invalid");
    if (url.origin !== "https://habi.invalid") return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
