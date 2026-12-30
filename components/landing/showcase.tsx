"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { templates } from "@/lib/templates";

/** Imagen de ejemplo de cada plantilla (public/showcase). El ancho respeta la proporción. */
const examples: Record<string, { width: number; alt: string }> = {
  taller: { width: 1422, alt: "Taller de carpintería a medida con mesa y sillas de madera" },
  tarjeta: { width: 1422, alt: "Diseñadora trabajando en su estudio" },
  estudio: { width: 1200, alt: "Reportaje de arquitectura e interiorismo" },
  evento: { width: 533, alt: "Invitación de boda con acuarela de los novios y flores" },
  tienda: { width: 1200, alt: "Aceite de oliva de cosecha propia, olivar y almazara" },
  menu: { width: 600, alt: "Restaurante de cocina de mercado" },
  curso: { width: 1200, alt: "Curso de Excel con ejercicios reales" },
  musica: { width: 600, alt: "Cartel del nuevo disco y la gira de un grupo de música" },
};

export function Showcase() {
  const [paused, setPaused] = useState(false);
  return (
    <section aria-label="Ejemplos de páginas por sector" className="pb-20">
      <div className="overflow-hidden motion-reduce:overflow-x-auto">
        <div className="showcase-track flex w-max" style={paused ? { animationPlayState: "paused" } : undefined}>
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className={copy ? "flex motion-reduce:hidden" : "flex"}>
              {templates.map((t, i) => (
                <li key={t.id} className="pr-4 sm:pr-5">
                  <Link href="/crear" tabIndex={copy ? -1 : 0} className="block">
                    <Image
                      src={`/showcase/${t.id}.webp`}
                      alt={examples[t.id].alt}
                      width={examples[t.id].width}
                      height={800}
                      unoptimized
                      loading={copy === 0 && i < 2 ? "eager" : "lazy"}
                      className="h-64 w-auto max-w-none rounded-2xl border border-line sm:h-[26rem]"
                    />
                    <p className="mt-3 text-sm font-medium">
                      {t.use}
                      {t.plan === "pro" && <span className="ml-2 text-muted">Pro</span>}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-4 flex max-w-6xl items-center justify-between gap-4 px-5 text-sm text-muted">
        <p>Ejemplos de lo que puedes anunciar con Habi.</p>
        <button type="button" onClick={() => setPaused(!paused)} className="flex items-center gap-1.5 motion-reduce:hidden">
          {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
          {paused ? "Reanudar" : "Pausar"}
        </button>
      </div>
    </section>
  );
}
