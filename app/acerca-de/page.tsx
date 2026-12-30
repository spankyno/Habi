import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteConfig, plans, formatPrice } from "@/lib/config";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Acerca de",
  description:
    "Qué es Habi, cómo funciona, su stack tecnológico, quién lo crea y cómo contactar. Creador de sitios web de una sola página, sin código.",
  alternates: { canonical: "/acerca-de" },
};

const sections = [
  {
    n: "01",
    title: "Qué es Habi",
    body: [
      "Habi es un creador de sitios web de una sola página, sin código. Está pensado para quien necesita una página clara y bonita —un oficio, una tarjeta de enlaces, un portfolio, un evento— sin aprender un editor profesional ni pagar por funciones que nunca usará.",
      "La idea es sencilla: pocas plantillas, muy cuidadas; bloques que nunca rompen el diseño; y publicar en menos de cinco minutos. Todo el diseño, las plantillas y los textos de Habi son originales.",
    ],
  },
  {
    n: "02",
    title: "Cómo funciona",
    body: [
      "Eliges una plantilla y la editas sin registrarte: el borrador se guarda en tu navegador. Al pulsar «Publicar» se te pide la cuenta (Google o enlace mágico) y el borrador se vincula a ella, sin perder nada. Recibes tu URL lista para copiar.",
      "El editor trabaja con bloques —texto, imagen, botón, enlaces sociales, separador, contenedor, columnas, galería y vídeo— que se reordenan arrastrando. No hay posicionamiento libre: es una decisión deliberada para que ninguna página se rompa en el móvil.",
    ],
  },
  {
    n: "03",
    title: "Planes",
    body: [
      `Free es gratis para siempre: hasta ${plans.free.maxSites} sitios con dirección propia en Habi (/p/tu-nombre), elementos básicos, 4 plantillas y una marca discreta «Hecho con Habi».`,
      `Pro cuesta ${formatPrice(plans.pro.priceMonthly)} al mes o ${formatPrice(plans.pro.priceYearly)} al año, con hasta ${plans.pro.maxSites} sitios, sin marca de agua, biblioteca completa de plantillas, formularios y widgets. El dominio personalizado está previsto para una fase posterior y aún no forma parte de Pro. Las funciones Pro se pueden probar en el editor; solo se pide mejorar el plan al publicar. Si cancelas, no se borra nada.`,
    ],
  },
  {
    n: "04",
    title: "Stack tecnológico",
    body: [
      "Next.js (App Router) y TypeScript en el frontal y el servidor, Tailwind CSS con componentes shadcn/ui para la interfaz y dnd-kit para arrastrar bloques en el editor.",
      "Supabase aporta autenticación, base de datos con seguridad a nivel de fila (RLS) y almacenamiento de imágenes. Stripe gestiona pagos y suscripciones. El despliegue corre en Vercel, con páginas publicadas como HTML ligero y en caché para que carguen rápido en cualquier móvil.",
    ],
  },
  {
    n: "05",
    title: "Privacidad y seguridad",
    body: [
      "El contenido de cada sitio se guarda como JSON validado y se sanea antes de publicarse. Las incrustaciones de terceros se aíslan en iframes con sandbox, los formularios llevan antispam y límite de peticiones, y cada página publicada incluye un enlace para denunciar abusos.",
      "Los límites de cada plan se validan en el servidor, no solo en la interfaz, y la marca de agua del plan Free se inserta al renderizar. El detalle completo está en la política de privacidad.",
    ],
  },
  {
    n: "06",
    title: "Autor y contacto",
    body: [
      "Habi lo crea Aitor Sánchez Gutiérrez, autor también de un blog de reflexiones sobre sociedad y tecnología y de Aitor Hub, una colección de más de 70 herramientas web gratuitas.",
      "Para dudas, sugerencias o avisos de abuso, usa la página de contacto. Si algo no funciona, cuéntalo: Habi se construye por fases y cada fase se prueba antes de seguir.",
    ],
  },
];

export default function AcercaDePage() {
  return (
    <div className="mx-auto grid max-w-6xl lg:grid-cols-2">
      {/* Columna izquierda: fija (sticky) en escritorio */}
      <div className="px-5 py-14 lg:sticky lg:top-16 lg:flex lg:h-[calc(100vh-4rem)] lg:flex-col lg:justify-center lg:py-10 lg:pr-12">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Acerca de</p>
        <h1 className="mt-3 font-display text-5xl font-semibold leading-[1.02] tracking-tight">
          Una página bonita no debería llevar una semana.
        </h1>
        <p className="mt-5 max-w-md leading-relaxed text-muted">
          Habi nace de una idea simple: la mayoría de la gente no necesita un constructor web
          enorme, necesita su página publicada hoy y que se vea bien.
        </p>
        <Image
          src="/og-image.png"
          alt="Imagen de presentación de Habi: «Tu página, en una tarde. Sin código.»"
          width={1200}
          height={630}
          priority
          className="mt-8 w-full rounded-2xl border border-line"
        />
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/crear" className={buttonVariants()}>
            Crear gratis
          </Link>
          <Link href={siteConfig.links.contacto} className={buttonVariants({ variant: "outline" })}>
            Contacto
          </Link>
        </div>
      </div>

      {/* Columna derecha: narrativa con scroll */}
      <div className="px-5 py-14 lg:border-l lg:border-line lg:py-20 lg:pl-12">
        {sections.map((s) => (
          <section key={s.n} aria-labelledby={`acerca-${s.n}`} className="border-t border-line py-10 first:border-t-0 first:pt-0">
            <p className="font-display text-sm font-semibold text-accent">{s.n}</p>
            <h2 id={`acerca-${s.n}`} className="mt-2 font-display text-3xl font-semibold tracking-tight">
              {s.title}
            </h2>
            {s.body.map((p) => (
              <p key={p.slice(0, 24)} className="mt-4 leading-relaxed text-muted">
                {p}
              </p>
            ))}
            {s.n === "05" && (
              <p className="mt-4">
                <Link href="/privacidad" className="font-medium text-accent underline-offset-4 hover:underline">
                  Leer la política de privacidad
                </Link>
              </p>
            )}
            {s.n === "06" && (
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                <Link href={siteConfig.links.blog} className="font-medium text-accent underline-offset-4 hover:underline">
                  Blog de Aitor
                </Link>
                <Link href={siteConfig.links.hub} className="font-medium text-accent underline-offset-4 hover:underline">
                  Aitor Hub
                </Link>
                <Link href="/licencia" className="font-medium text-accent underline-offset-4 hover:underline">
                  Licencia
                </Link>
              </p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
