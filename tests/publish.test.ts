import { describe, expect, it } from "vitest";
import { templates } from "@/lib/templates";
import { parseSiteDocument, templateToDocument } from "@/lib/site-schema";
import { checkPublish, checkSiteLimit } from "@/lib/publish-rules";

describe("tamaño de bloques", () => {
  it("los borradores de la fase 2 sin tamaño siguen siendo válidos (normal)", () => {
    const old = JSON.parse(JSON.stringify(templateToDocument(templates[0])));
    for (const b of old.blocks) delete b.size;
    const parsed = parseSiteDocument(old);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      const image = parsed.data.blocks.find((b) => b.type === "imagen");
      expect(image && "size" in image && image.size).toBe("normal");
    }
  });

  it("acepta pequeño y grande, rechaza tamaños inventados", () => {
    const doc = templateToDocument(templates[0]);
    const image = doc.blocks.find((b) => b.type === "imagen")!;
    if ("size" in image) image.size = "grande";
    expect(parseSiteDocument(doc).success).toBe(true);
    (image as { size: string }).size = "enorme";
    expect(parseSiteDocument(doc).success).toBe(false);
  });
});

describe("reglas de publicación", () => {
  it("Free publica plantilla gratuita y no una Pro", () => {
    expect(checkPublish(templateToDocument(templates[0], "Mi taller"), "free").ok).toBe(true);
    const pro = checkPublish(templateToDocument(templates[4], "Mi tienda"), "free");
    expect(pro.ok).toBe(false);
    if (!pro.ok) expect(pro.needsPro).toBe(true);
    expect(checkPublish(templateToDocument(templates[4], "Mi tienda"), "pro").ok).toBe(true);
  });

  it("rechaza slugs cortos o reservados y páginas vacías", () => {
    const doc = templateToDocument(templates[0], "Mi taller");
    doc.slug = "ab";
    expect(checkPublish(doc, "free").ok).toBe(false);
    doc.slug = "editor";
    expect(checkPublish(doc, "free").ok).toBe(false);
    doc.slug = "mi-taller";
    doc.blocks = [];
    expect(checkPublish(doc, "free").ok).toBe(false);
  });

  it("límites de sitios por plan", () => {
    expect(checkSiteLimit(2, "free").ok).toBe(true);
    expect(checkSiteLimit(3, "free").ok).toBe(false);
    expect(checkSiteLimit(24, "pro").ok).toBe(true);
    expect(checkSiteLimit(25, "pro").ok).toBe(false);
  });
});

describe("seguridad de contenido", () => {
  it("rechaza imágenes por http y acepta https", () => {
    const doc = templateToDocument(templates[0]);
    const image = doc.blocks.find((b) => b.type === "imagen")!;
    if ("src" in image) image.src = "http://ejemplo.com/foto.jpg";
    expect(parseSiteDocument(doc).success).toBe(false);
    if ("src" in image) image.src = "https://ejemplo.com/foto.jpg";
    expect(parseSiteDocument(doc).success).toBe(true);
  });

  it("los slugs de suplantación están reservados", () => {
    const doc = templateToDocument(templates[0], "Soporte");
    doc.slug = "soporte";
    expect(checkPublish(doc, "free").ok).toBe(false);
    doc.slug = "oficial";
    expect(checkPublish(doc, "free").ok).toBe(false);
  });
});
