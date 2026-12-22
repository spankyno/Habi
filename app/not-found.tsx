import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-24 text-center">
      <p className="font-display text-sm font-semibold text-accent">404</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">
        Esta página no existe. La tuya podría.
      </h1>
      <p className="mt-4 text-muted">El enlace puede estar mal escrito o la página se ha movido.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonVariants()}>
          Volver al inicio
        </Link>
        <Link href="/crear" className={buttonVariants({ variant: "outline" })}>
          Crear gratis
        </Link>
      </div>
    </div>
  );
}
