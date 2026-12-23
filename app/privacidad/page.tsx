import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacidad",
  description: "Política de privacidad de Habi: qué datos se tratan, para qué y qué derechos tienes.",
  alternates: { canonical: "/privacidad" },
};

/*
  NOTA PARA EL AUTOR: texto provisional y fiel a las fases 1-2 (sin cuentas,
  sin analítica, sin cookies de seguimiento). Cuando adjuntes tu archivo
  de privacidad definitivo, se integra aquí y se amplía con cuentas,
  pagos y formularios en las fases 3-4.
*/
const sections: { title: string; body: string[] }[] = [
  {
    title: "Responsable",
    body: [
      `Habi es un proyecto de ${siteConfig.author}. Para cualquier cuestión sobre privacidad puedes escribir desde la página de contacto.`,
    ],
  },
  {
    title: "Qué datos se tratan en esta fase",
    body: [
      "En la fase actual Habi no tiene cuentas de usuario ni formularios, y no usa analítica ni cookies de seguimiento. La única información que se guarda es local, en tu navegador: tu preferencia de tema claro u oscuro y, si empiezas a crear un sitio, tu borrador completo, incluidas las imágenes que subas al editor (se reducen en tu navegador). Nada de eso sale de tu dispositivo.",
      "El alojamiento (Vercel) puede registrar datos técnicos de acceso, como la dirección IP y el navegador, para servir la página y mantener la seguridad del servicio.",
    ],
  },
  {
    title: "Cuando existan cuentas y pagos",
    body: [
      "Al incorporar registro, publicación de sitios, formularios y suscripciones, esta política se actualizará antes de activar esas funciones: qué datos se recogen, con qué base legal, cuánto tiempo se conservan, qué encargados intervienen (autenticación, base de datos y pagos) y cómo ejercer tus derechos, incluido el borrado completo de la cuenta.",
      "Los formularios que los usuarios publiquen en sus sitios pedirán consentimiento expreso a quien los rellene, conforme al RGPD.",
    ],
  },
  {
    title: "Tus derechos",
    body: [
      "Puedes solicitar acceso, rectificación, supresión, oposición, limitación y portabilidad de tus datos escribiendo desde la página de contacto. También puedes reclamar ante la Agencia Española de Protección de Datos.",
    ],
  },
];

export default function PrivacidadPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-5xl font-semibold tracking-tight">Privacidad</h1>
      <p className="mt-4 text-muted">Última actualización: 22 de diciembre de 2026.</p>
      {sections.map((s) => (
        <section key={s.title} className="mt-10">
          <h2 className="font-display text-2xl font-semibold">{s.title}</h2>
          {s.body.map((p) => (
            <p key={p.slice(0, 24)} className="mt-3 leading-relaxed text-muted">
              {p}
            </p>
          ))}
        </section>
      ))}
      <p className="mt-12">
        <Link href={siteConfig.links.contacto} className="font-medium text-accent underline-offset-4 hover:underline">
          Ir a la página de contacto
        </Link>
      </p>
    </article>
  );
}
