import { describe, expect, it } from "vitest";
import { plans, monthlyEquivalent, siteConfig } from "@/lib/config";
import { templates, getTemplate } from "@/lib/templates";
import { t } from "@/lib/i18n";

describe("planes", () => {
  it("Free: 3 sitios, gratis y con marca de agua", () => {
    expect(plans.free.maxSites).toBe(3);
    expect(plans.free.priceMonthly).toBe(0);
    expect(plans.free.watermark).toBe(true);
    expect(plans.free.customDomain).toBe(false);
  });

  it("Pro: más sitios que Free, sin marca y con dominio propio", () => {
    expect(plans.pro.maxSites).toBeGreaterThan(plans.free.maxSites);
    expect(plans.pro.watermark).toBe(false);
    expect(plans.pro.customDomain).toBe(true);
  });

  it("el anual equivale a 10 meses (2 gratis)", () => {
    expect(plans.pro.priceYearly).toBe(plans.pro.priceMonthly * 10);
    expect(monthlyEquivalent(plans.pro)).toBe(5);
    expect(monthlyEquivalent(plans.free)).toBe(0);
  });
});

describe("plantillas", () => {
  it("hay exactamente 4 plantillas gratuitas y el resto Pro", () => {
    expect(templates.filter((x) => x.plan === "free")).toHaveLength(4);
    expect(templates.filter((x) => x.plan === "pro").length).toBeGreaterThan(0);
  });

  it("los identificadores son únicos y getTemplate tiene reserva segura", () => {
    expect(new Set(templates.map((x) => x.id)).size).toBe(templates.length);
    expect(getTemplate("no-existe").id).toBe(templates[0].id);
    expect(getTemplate(undefined).id).toBe(templates[0].id);
  });
});

describe("pie de página y enlaces del autor", () => {
  it("copyright exacto pedido por el autor", () => {
    expect(t.footer.copyright).toBe(
      "Autor: Aitor Sánchez Gutiérrez. © 2026 - Todos los derechos reservados.",
    );
  });

  it("enlaces externos correctos", () => {
    expect(siteConfig.links.blog).toBe("https://aitorsanchez.pages.dev/");
    expect(siteConfig.links.hub).toBe("https://aitorhub.vercel.app/");
    expect(siteConfig.links.contacto).toBe("https://aitorsanchez.pages.dev/contacto/");
  });
});
