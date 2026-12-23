import { describe, expect, it } from "vitest";
import { templates } from "@/lib/templates";
import {
  createBlock,
  parseSiteDocument,
  slugify,
  templateToDocument,
  videoEmbedUrl,
  type BlockType,
} from "@/lib/site-schema";
import {
  duplicateBlock,
  insertBlock,
  moveBlock,
  removeBlock,
  reorderBlock,
} from "@/lib/editor-ops";

const doc = () => templateToDocument(templates[0], "Carpintería Martín");

describe("documento de sitio", () => {
  it("todas las plantillas generan un documento válido", () => {
    for (const t of templates) {
      const result = parseSiteDocument(templateToDocument(t));
      expect(result.success, t.id).toBe(true);
    }
  });

  it("el plan del documento sigue a la plantilla y el slug se normaliza", () => {
    expect(doc().plan).toBe("free");
    expect(doc().slug).toBe("carpinteria-martin");
    expect(templateToDocument(templates[4]).plan).toBe("pro");
    expect(slugify("  ¡Hola, Mundo! 2026 ")).toBe("hola-mundo-2026");
  });

  it("rechaza documentos manipulados: URL peligrosa, color inválido, tipo desconocido", () => {
    const bad1 = doc();
    (bad1.blocks[3] as { url: string }).url = "javascript:alert(1)";
    expect(parseSiteDocument(bad1).success).toBe(false);

    const bad2 = doc();
    bad2.style.accent = "rojo";
    expect(parseSiteDocument(bad2).success).toBe(false);

    const bad3 = JSON.parse(JSON.stringify(doc()));
    bad3.blocks.push({ id: "x", type: "script", align: "centro", spacing: "normal" });
    expect(parseSiteDocument(bad3).success).toBe(false);
  });

  it("los 9 tipos de bloque se crean válidos", () => {
    const types: BlockType[] = [
      "texto", "imagen", "boton", "social", "separador",
      "contenedor", "columnas", "galeria", "video",
    ];
    for (const type of types) {
      const d = insertBlock(doc(), createBlock(type));
      expect(parseSiteDocument(d).success, type).toBe(true);
    }
  });
});

describe("operaciones del editor", () => {
  it("insertar tras el seleccionado, mover, reordenar y borrar", () => {
    const d = doc();
    const first = d.blocks[0];
    const inserted = insertBlock(d, createBlock("separador"), first.id);
    expect(inserted.blocks[1].type).toBe("separador");

    const moved = moveBlock(inserted, inserted.blocks[1].id, 1);
    expect(moved.blocks[2].type).toBe("separador");
    expect(moveBlock(d, d.blocks[0].id, -1)).toBe(d);

    const reordered = reorderBlock(d, d.blocks[0].id, d.blocks[2].id);
    expect(reordered.blocks[2].id).toBe(d.blocks[0].id);

    expect(removeBlock(d, first.id).blocks).toHaveLength(d.blocks.length - 1);
  });

  it("duplicar crea identificadores nuevos también en listas internas", () => {
    const d = doc();
    const social = d.blocks.find((b) => b.type === "social")!;
    const { doc: next, newId } = duplicateBlock(d, social.id);
    expect(next.blocks).toHaveLength(d.blocks.length + 1);
    const copy = next.blocks.find((b) => b.id === newId)!;
    expect(copy.id).not.toBe(social.id);
    if (copy.type === "social" && social.type === "social") {
      expect(copy.links[0].id).not.toBe(social.links[0].id);
      expect(copy.links[0].label).toBe(social.links[0].label);
    }
    expect(parseSiteDocument(next).success).toBe(true);
  });
});

describe("vídeo", () => {
  it("convierte YouTube y Vimeo a incrustación segura y rechaza el resto", () => {
    expect(videoEmbedUrl("https://www.youtube.com/watch?v=abc123_-X")).toBe(
      "https://www.youtube-nocookie.com/embed/abc123_-X",
    );
    expect(videoEmbedUrl("https://youtu.be/abc123_-XYZ")).toBe(
      "https://www.youtube-nocookie.com/embed/abc123_-XYZ",
    );
    expect(videoEmbedUrl("https://www.youtube.com/shorts/xyz9abc1234")).toBe(
      "https://www.youtube-nocookie.com/embed/xyz9abc1234",
    );
    expect(videoEmbedUrl("https://vimeo.com/123456")).toBe(
      "https://player.vimeo.com/video/123456",
    );
    expect(videoEmbedUrl("https://ejemplo.com/video")).toBeNull();
    expect(videoEmbedUrl("no es una url")).toBeNull();
  });
});
