"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Tracker propio del autor para su dashboard; el script no se toca.
 * Solo se carga en páginas públicas de Habi: nunca con sesión de cuenta
 * (editor, panel, entrar) ni en páginas publicadas de usuarios (/p/),
 * para que un compromiso de ese Worker no alcance sesiones ni terceros.
 */
const PUBLIC_PATHS = ["/", "/crear", "/acerca-de", "/pro", "/privacidad", "/licencia"];

export function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!PUBLIC_PATHS.includes(pathname)) return;
    if (document.querySelector('script[data-app="habi-unera"]')) return;
    const script = document.createElement("script");
    script.src = "https://aitors-hub-dashboard.asanchezgu.workers.dev/tracker.js";
    script.dataset.app = "habi-unera";
    script.dataset.key = "ak_2c4819cc682745b393fe0e579e1a4350";
    script.async = true;
    document.body.appendChild(script);
  }, [pathname]);

  return null;
}
