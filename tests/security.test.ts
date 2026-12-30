import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/safe-path";
import { checkPublish } from "@/lib/publish-rules";
import { templates } from "@/lib/templates";
import { templateToDocument, videoEmbedUrl } from "@/lib/site-schema";

describe("seguridad", () => {
  it("no redirige fuera del sitio", () => {
    for (const bad of ["//evil.com", "/\\evil.com", "/\t/evil.com", "https://evil.com", "/..//evil.com"])
      expect(safeNextPath(bad)).toBe("/mis-sitios");
    expect(safeNextPath("/mis-sitios/envios?a=1")).toBe("/mis-sitios/envios?a=1");
  });

  it("no publica una plantilla Pro aunque el navegador diga que es Free", () => {
    const pro = templates.find((t) => t.plan === "pro")!;
    const doc = { ...templateToDocument(pro, "Mi sitio"), plan: "free" as const };
    expect(checkPublish(doc, "free").ok).toBe(false);
  });

  it("rechaza identificadores de vídeo manipulados", () => {
    expect(videoEmbedUrl("https://youtube.com/watch?v=../x?a=1")).toBeNull();
  });
});
