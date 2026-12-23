"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthNav } from "@/components/auth-nav";

const links = [
  { href: "/#plantillas", label: t.nav.plantillas },
  { href: "/#como-funciona", label: t.nav.comoFunciona },
  { href: "/#precios", label: t.nav.precios },
  { href: "/acerca-de", label: t.nav.acercaDe },
];

export function Logo() {
  return (
    <Link href="/" className="flex items-baseline gap-1" aria-label="Habi, inicio">
      <span className="font-display text-[28px] font-semibold leading-none tracking-tight">
        habi
      </span>
      <span aria-hidden className="size-2 rounded-full bg-accent" />
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Logo />
        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-2 text-sm text-muted transition-colors duration-[180ms] hover:bg-surface hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <AuthNav />
          <ThemeToggle />
          <Link href="/crear" className={buttonVariants({ size: "sm" })}>
            {t.nav.crearGratis}
          </Link>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full hover:bg-surface md:hidden"
            aria-expanded={open}
            aria-label={open ? t.nav.cerrarMenu : t.nav.abrirMenu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Principal móvil" className="border-t border-line/70 px-5 py-3 md:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 text-base hover:bg-surface"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/mis-sitios"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-3 text-base hover:bg-surface"
          >
            Mis sitios
          </Link>
        </nav>
      )}
    </header>
  );
}
