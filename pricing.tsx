"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { plans, formatPrice, monthlyEquivalent } from "@/lib/config";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const freeFeatures = [
  `Hasta ${plans.free.maxSites} sitios`,
  "Subdominio propio de Habi",
  "Elementos básicos: texto, imagen, botón, enlaces sociales, separador, contenedor, columnas, galería y vídeo",
  "4 plantillas iniciales",
  "Marca discreta «Hecho con Habi»",
];

const proFeatures = [
  `Hasta ${plans.pro.maxSites} sitios`,
  "Sin marca de agua",
  "Biblioteca completa de plantillas",
  "Iconos, fondos y fuentes extra",
  "Formularios de contacto y newsletter",
  "Widgets: mapa, calendario, pagos e incrustaciones",
  "Dominio personalizado con SSL",
];

export function Pricing() {
  const [yearly, setYearly] = useState(true);
  const proPrice = yearly ? monthlyEquivalent(plans.pro) : plans.pro.priceMonthly;

  return (
    <div>
      <div className="mb-8 inline-flex rounded-full border border-line p-1" role="group" aria-label="Periodo de facturación">
        {[
          { id: false, label: "Mensual" },
          { id: true, label: "Anual" },
        ].map((o) => (
          <button
            key={o.label}
            type="button"
            aria-pressed={yearly === o.id}
            onClick={() => setYearly(o.id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors duration-[180ms]",
              yearly === o.id ? "bg-ink text-paper" : "text-muted hover:text-ink",
            )}
          >
            {o.label}
            {o.id && <span className="ml-1.5 text-xs opacity-80">2 meses gratis</span>}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="plan-free" className="rounded-3xl border border-line p-7">
          <h3 id="plan-free" className="font-display text-2xl font-semibold">Free</h3>
          <p className="mt-3">
            <span className="font-display text-5xl font-semibold">{formatPrice(0)}</span>
            <span className="text-muted"> para siempre</span>
          </p>
          <p className="mt-2 text-sm text-muted">Para tu primera página y para probar sin compromiso.</p>
          <ul className="mt-6 space-y-3 text-sm">
            {freeFeatures.map((f) => (
              <li key={f} className="flex gap-2.5">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <Link href="/crear" className={cn(buttonVariants({ variant: "outline" }), "mt-8 w-full")}>
            Crear gratis
          </Link>
        </section>

        <section aria-labelledby="plan-pro" className="rounded-3xl border-2 border-accent bg-accent-soft/40 p-7">
          <h3 id="plan-pro" className="font-display text-2xl font-semibold">Pro</h3>
          <p className="mt-3">
            <span className="font-display text-5xl font-semibold">{formatPrice(proPrice)}</span>
            <span className="text-muted"> / mes</span>
          </p>
          <p className="mt-2 text-sm text-muted">
            {yearly
              ? `${formatPrice(plans.pro.priceYearly)} al año, en un solo pago.`
              : "Mes a mes, sin permanencia."}{" "}
            Si cancelas, no se borra nada: conservas tus sitios y se desactivan las funciones Pro.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {proFeatures.map((f) => (
              <li key={f} className="flex gap-2.5">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <Link href="/crear" className={cn(buttonVariants(), "mt-8 w-full")}>
            Empezar gratis y mejorar luego
          </Link>
        </section>
      </div>
    </div>
  );
}
