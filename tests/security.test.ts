import { describe, expect, it } from "vitest";
import { safeInternalPath } from "@/lib/safe-path";
import { templates } from "@/lib/templates";
import { templateToDocument, videoEmbedUrl } from "@/lib/site-schema";
import { checkPublish } from "@/lib/publish-rules";

describe("redirección tras login", () => {
  it("acepta rutas internas y rechaza salidas", () => {
    expect(safeInternalPath("/mis-sitios")).toBe("/mis-sitios");
    expect(safeInternalPath("/editor?sitio=1")).toBe("/editor?sitio=1");
    expect(safeInternalPath("//evil.example")).toBe("/mis-sitios");
    expect(safeInternalPath("/\\evil.example")).toBe("/mis-sitios");
    expect(safeInternalPath("https://evil.example")).toBe("/mis-sitios");
    expect(safeInternalPath(null)).toBe("/mis-sitios");
  });
});

describe("plantilla Pro disfrazada", () => {
  it("cambiar plan en el JSON no basta para publicar plantilla Pro en Free", () => {
    const pro = templates.find((t) => t.plan === "pro")!;
    const doc = templateToDocument(pro, "Mi tienda");
    doc.plan = "free"; // intento de disfraz
    const check = checkPublish(doc, "free");
    expect(check.ok).toBe(false);
    if (!check.ok) expect(check.needsPro).toBe(true);
  });
});

describe("ID de vídeo", () => {
  it("valida el identificador de YouTube", () => {
    expect(videoEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toContain("dQw4w9WgXcQ");
    expect(videoEmbedUrl("https://youtu.be/x")).toBeNull();
    expect(videoEmbedUrl("https://www.youtube.com/watch?v=../../etc")).toBeNull();
  });
});
