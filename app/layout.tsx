import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { plans, siteConfig } from "@/lib/config";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["opsz"],
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Habi — Tu página, en una tarde. Sin código.",
    template: "%s · Habi",
  },
  description: siteConfig.description,
  applicationName: "Habi",
  authors: [{ name: siteConfig.author, url: siteConfig.links.blog }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Habi",
    title: "Habi — Tu página, en una tarde. Sin código.",
    description: siteConfig.description,
    url: "/",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Habi, creador de sitios web de una sola página sin código",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Habi — Tu página, en una tarde. Sin código.",
    description: siteConfig.description,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  verification: { google: "MEiDmnJOvnWITHUi0HCLxuoulOEm0oTM4fwQMugxoyY" },
  category: "technology",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteConfig.url}/#autor`,
      name: siteConfig.author,
      url: siteConfig.links.blog,
      sameAs: [siteConfig.links.blog, siteConfig.links.hub],
      contactPoint: {
        "@type": "ContactPoint",
        url: siteConfig.links.contacto,
        contactType: "customer support",
        availableLanguage: "es",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#web`,
      url: `${siteConfig.url}/`,
      name: "Habi",
      description: siteConfig.description,
      inLanguage: "es",
      publisher: { "@id": `${siteConfig.url}/#autor` },
    },
    {
      "@type": "WebApplication",
      "@id": `${siteConfig.url}/#app`,
      name: "Habi",
      url: `${siteConfig.url}/`,
      description: siteConfig.description,
      applicationCategory: "WebApplication",
      operatingSystem: "Web",
      inLanguage: "es",
      image: `${siteConfig.url}/og-image.png`,
      author: { "@id": `${siteConfig.url}/#autor` },
      isPartOf: { "@id": `${siteConfig.url}/#web` },
      offers: [
        {
          "@type": "Offer",
          name: "Habi Free",
          price: "0",
          priceCurrency: "EUR",
          description: `Hasta ${plans.free.maxSites} sitios con marca «Hecho con Habi».`,
        },
        {
          "@type": "Offer",
          name: "Habi Pro",
          price: String(plans.pro.priceMonthly),
          priceCurrency: "EUR",
          description: `Hasta ${plans.pro.maxSites} sitios, sin marca de agua, formularios y widgets. Precio mensual; anual ${plans.pro.priceYearly} €.`,
        },
      ],
    },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem("habi-tema");if(t==="oscuro"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen antialiased">
        <link rel="preconnect" href="https://aitors-hub-dashboard.asanchezgu.workers.dev" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="contenido">{children}</main>
        <SiteFooter />
        {/* Tracker propio del autor para su dashboard; no se toca. */}
        <script
          src="https://aitors-hub-dashboard.asanchezgu.workers.dev/tracker.js"
          data-app="habi-unera"
          data-key="ak_2c4819cc682745b393fe0e579e1a4350"
          async
        />
      </body>
    </html>
  );
}
