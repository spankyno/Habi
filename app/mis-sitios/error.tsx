"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

/** Si algo falla en el panel, mensaje útil en vez de pantalla rota. */
export default function MisSitiosError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Mis sitios</h1>
      <p role="alert" className="mt-8 rounded-3xl border border-accent bg-accent-soft/50 p-6 text-sm leading-relaxed">
        Algo ha fallado al cargar el panel. Tus sitios y tu página publicada no se han perdido.
        {error.digest ? ` Código del error: ${error.digest}.` : ""}
      </p>
      <div className="mt-6 flex gap-2">
        <button type="button" className={buttonVariants({ size: "sm" })} onClick={reset}>
          Reintentar
        </button>
        <Link href="/editor" className={buttonVariants({ variant: "outline", size: "sm" })}>
          Ir al editor
        </Link>
      </div>
    </div>
  );
}
