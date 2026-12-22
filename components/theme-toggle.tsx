"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { t } from "@/lib/i18n";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("habi-tema", next ? "oscuro" : "claro");
    } catch {
      /* almacenamiento no disponible: el tema vale para esta visita */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? t.nav.temaClaro : t.nav.temaOscuro}
      aria-pressed={dark}
      className="inline-flex size-10 items-center justify-center rounded-full text-ink transition-colors duration-[180ms] hover:bg-surface"
    >
      {dark ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
    </button>
  );
}
