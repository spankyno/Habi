import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Licencia",
  description: "Licencia y derechos de uso de Habi y de las páginas creadas con Habi.",
  alternates: { canonical: "/licencia" },
};

/*
  NOTA PARA EL AUTOR: texto provisional coherente con el pie de página
  («Todos los derechos reservados»). Cuando adjuntes tu archivo de
  licencia definitivo, se integra aquí tal cual.
*/
export default function LicenciaPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-5xl font-semibold tracking-tight">Licencia</h1>
      <p className="mt-6 leading-relaxed text-muted">
        Autor: {siteConfig.author}. © 2026 - Todos los derechos reservados.
      </p>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold">La aplicación</h2>
        <p className="mt-3 leading-relaxed text-muted">
          El código, el diseño, las plantillas y los textos de Habi son obra original de su autor.
          No está permitida su copia, redistribución ni uso comercial sin autorización expresa.
          Las bibliotecas de terceros utilizadas se rigen por sus propias licencias.
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold">Tu contenido</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Los textos, imágenes y demás contenido que publiques en tus sitios son tuyos. Al
          publicarlos con Habi concedes únicamente el permiso técnico necesario para alojarlos y
          mostrarlos en tu página. Eres responsable de tener los derechos sobre lo que publiques.
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold">Uso aceptable</h2>
        <p className="mt-3 leading-relaxed text-muted">
          No se pueden publicar páginas con contenido ilegal, engañoso o que vulnere derechos de
          terceros. Cada página publicada incluye un enlace para denunciar abusos, y el contenido
          denunciado puede retirarse tras su revisión.
        </p>
      </section>
      <p className="mt-12">
        <Link href={siteConfig.links.contacto} className="font-medium text-accent underline-offset-4 hover:underline">
          Contacto para permisos y avisos
        </Link>
      </p>
    </article>
  );
}
