import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { t } from "@/lib/i18n";
import { plans } from "@/lib/config";
import { buttonVariants } from "@/components/ui/button";
import { EditorDemo } from "@/components/landing/editor-demo";
import { TemplateGallery } from "@/components/landing/template-gallery";
import { Showcase } from "@/components/landing/showcase";
import { Pricing } from "@/components/landing/pricing";
import { cn } from "@/lib/utils";

const steps = [
  {
    n: "01",
    title: "Elige una plantilla",
    text: "Cuatro gratuitas para empezar, pensadas para casos reales: un oficio, una tarjeta de enlaces, un portfolio, un evento.",
  },
  {
    n: "02",
    title: "Edita sin registrarte",
    text: "Cambia textos, foto y colores en el editor. Tu borrador se guarda en tu navegador y no se pierde si luego creas la cuenta.",
  },
  {
    n: "03",
    title: "Publica y comparte",
    text: "Al publicar te pedimos la cuenta (Google o enlace mágico) y te damos tu URL lista para copiar. En menos de cinco minutos.",
  },
];

const principles = [
  {
    title: "Bonito por defecto",
    text: "Bloques con espaciado y tipografía cuidados. No hay posicionamiento libre que pueda romper el diseño en el móvil.",
  },
  {
    title: "Rápido de verdad",
    text: "Páginas publicadas como HTML ligero con imágenes optimizadas. Objetivo: 90 o más en Lighthouse móvil.",
  },
  {
    title: "Sin letra pequeña",
    text: `Free es gratis para siempre con ${plans.free.maxSites} sitios. Pro se puede probar en el editor y solo se pide al publicar.`,
  },
];

const faqs = [
  {
    q: "¿Necesito registrarme para probar el editor?",
    a: "No. Puedes elegir plantilla y editar sin cuenta ni tarjeta. Solo te pedimos registrarte al publicar, y el borrador que ya tengas se conserva.",
  },
  {
    q: "¿Qué incluye el plan Free?",
    a: `Hasta ${plans.free.maxSites} sitios con subdominio de Habi, los elementos básicos y 4 plantillas. Las páginas gratuitas llevan una marca discreta «Hecho con Habi».`,
  },
  {
    q: "¿Puedo probar las funciones Pro sin pagar?",
    a: "Sí. En el editor se ven con un candado, pero puedes usarlas para ver cómo quedaría tu página. Solo se pide mejorar el plan al publicar con ellas.",
  },
  {
    q: "Si cancelo Pro, ¿pierdo mis páginas?",
    a: "No se borra nada. Conservas tus sitios y su contenido; se desactivan las funciones de pago (dominio personalizado, formularios, widgets) y vuelve la marca de agua. Te avisamos antes de que ocurra.",
  },
  {
    q: "¿Puedo usar mi propio dominio?",
    a: "Sí, con Pro: conectas tu dominio y Habi se encarga del certificado SSL.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-16 sm:pt-24">
        <p className="animate-rise text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          {t.hero.kicker}
        </p>
        <h1 className="mt-4 max-w-3xl animate-rise font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-7xl">
          {t.hero.titulo}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{t.hero.texto}</p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link href="/crear" className={buttonVariants({ size: "lg" })}>
            {t.nav.crearGratis} <ArrowRight aria-hidden />
          </Link>
          <Link href="#plantillas" className={buttonVariants({ variant: "outline", size: "lg" })}>
            {t.hero.verEjemplos}
          </Link>
        </div>
        <p className="mt-5 text-sm text-muted">{t.hero.nota}</p>
      </section>

      <Showcase />

      <section aria-label="Demostración del editor" className="mx-auto max-w-6xl px-5 pb-24">
        <EditorDemo />
      </section>

      <section id="plantillas" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="max-w-2xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Plantillas con criterio, no un catálogo infinito.
          </h2>
          <p className="mt-4 max-w-2xl text-muted">
            Pocas y muy cuidadas. Cada una está pensada para un caso concreto y se adapta a móvil,
            tablet y escritorio sin que tengas que tocar nada.
          </p>
          <div className="mt-10">
            <TemplateGallery />
          </div>
        </div>
      </section>

      <section id="como-funciona" className="scroll-mt-24 border-t border-line bg-surface/50">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Cómo funciona
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="border-t-2 border-ink pt-5">
                <p className="font-display text-sm font-semibold text-accent">{s.n}</p>
                <h3 className="mt-2 font-display text-2xl font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-16 grid gap-10 border-t border-line pt-12 md:grid-cols-3">
            {principles.map((p) => (
              <div key={p.title}>
                <h3 className="font-display text-xl font-semibold">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="precios" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Precios claros
          </h2>
          <p className="mt-4 max-w-2xl text-muted">
            Empieza gratis y mejora solo si necesitas dominio propio, formularios o quitar la marca.
          </p>
          <div className="mt-10">
            <Pricing />
          </div>
        </div>
      </section>

      <section aria-labelledby="faq" className="border-t border-line">
        <div className="mx-auto max-w-3xl px-5 py-20">
          <h2 id="faq" className="font-display text-4xl font-semibold tracking-tight">
            Preguntas frecuentes
          </h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium marker:hidden [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown
                    aria-hidden
                    className="size-5 shrink-0 text-muted transition-transform duration-[180ms] group-open:rotate-180"
                  />
                </summary>
                <p className="pb-5 leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-14 text-center">
            <p className="font-display text-3xl font-semibold tracking-tight">
              Tu página puede estar en línea hoy.
            </p>
            <Link href="/crear" className={cn(buttonVariants({ size: "lg" }), "mt-6")}>
              {t.nav.crearGratis} <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
