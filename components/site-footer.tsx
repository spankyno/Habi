import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { t } from "@/lib/i18n";

export function SiteFooter() {
  const links = [
    { href: "/acerca-de", label: t.footer.acercaDe },
    { href: siteConfig.links.blog, label: t.footer.blog },
    { href: siteConfig.links.hub, label: t.footer.hub },
    { href: siteConfig.links.contacto, label: t.footer.contacto },
    { href: "/privacidad", label: t.footer.privacidad },
    { href: "/licencia", label: t.footer.licencia },
  ];

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="text-muted underline-offset-4 transition-colors duration-[180ms] hover:text-ink hover:underline"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-muted">{t.footer.copyright}</p>
      </div>
    </footer>
  );
}
