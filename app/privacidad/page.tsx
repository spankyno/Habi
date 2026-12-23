import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacidad",
  description: "Política de privacidad de Habi: qué datos se tratan, para qué y qué derechos tienes.",
  alternates: { canonical: "/privacidad" },
};

/*
  NOTA PARA EL AUTOR: texto provisional y fiel a las fases 1-3 (cuentas Supabase,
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
    title: "Qué datos se tratan",
    body: [
      "Sin cuenta, Habi no usa analítica ni cookies de seguimiento. Tu preferencia de tema y tu borrador del editor, incluidas las imágenes que subas (se reducen en tu navegador), se guardan solo en tu dispositivo.",
      "Si creas una cuenta, se tratan tu correo electrónico (para entrar con Google o enlace mágico, sin contraseñas), tus sitios y sus versiones publicadas, y las imágenes que subas a tu almacenamiento. La autenticación, la base de datos y el almacenamiento los presta Supabase; el alojamiento web, Vercel. Ambos pueden registrar datos técnicos de acceso, como la dirección IP y el navegador, para prestar y proteger el servicio.",
      "Las páginas que publiques son públicas por definición: cualquiera con su URL puede verlas, y llevan un enlace para denunciar abusos.",
    ],
  },
  {
    title: "Pagos y formularios",
    body: [
      "Si te suscribes a Pro, el pago lo procesa Stripe: Habi no ve ni guarda tu tarjeta, solo el estado de tu suscripción y tu identificador de cliente en Stripe. Puedes gestionar o cancelar la suscripción desde el portal de Stripe; al cancelar no se borra tu cuenta ni tus sitios.",
      "Los formularios de las páginas Pro guardan nombre, correo y mensaje de quien los envía, con su consentimiento expreso, para que el dueño de la página pueda responder. El dueño puede eliminarlos en su bandeja de envíos.",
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
      <p className="mt-4 text-muted">Última actualización: 23 de diciembre de 2026.</p>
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
