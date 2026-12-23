import { uid, type Block, type SiteDocument } from "@/lib/site-schema";

/** Operaciones puras sobre el documento: fáciles de probar sin interfaz. */

export function insertBlock(doc: SiteDocument, block: Block, afterId?: string): SiteDocument {
  const index = afterId ? doc.blocks.findIndex((b) => b.id === afterId) : -1;
  const blocks = [...doc.blocks];
  blocks.splice(index >= 0 ? index + 1 : blocks.length, 0, block);
  return { ...doc, blocks };
}

export function removeBlock(doc: SiteDocument, id: string): SiteDocument {
  return { ...doc, blocks: doc.blocks.filter((b) => b.id !== id) };
}

export function moveBlock(doc: SiteDocument, id: string, direction: -1 | 1): SiteDocument {
  const index = doc.blocks.findIndex((b) => b.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= doc.blocks.length) return doc;
  const blocks = [...doc.blocks];
  const [moved] = blocks.splice(index, 1);
  blocks.splice(target, 0, moved);
  return { ...doc, blocks };
}

export function reorderBlock(doc: SiteDocument, activeId: string, overId: string): SiteDocument {
  const from = doc.blocks.findIndex((b) => b.id === activeId);
  const to = doc.blocks.findIndex((b) => b.id === overId);
  if (from < 0 || to < 0 || from === to) return doc;
  const blocks = [...doc.blocks];
  const [moved] = blocks.splice(from, 1);
  blocks.splice(to, 0, moved);
  return { ...doc, blocks };
}

/** Copia profunda con identificadores nuevos, también en listas internas. */
export function duplicateBlock(doc: SiteDocument, id: string): { doc: SiteDocument; newId: string } {
  const original = doc.blocks.find((b) => b.id === id);
  if (!original) return { doc, newId: id };
  const copy = JSON.parse(JSON.stringify(original)) as Block;
  copy.id = uid();
  if (copy.type === "social") copy.links.forEach((l) => (l.id = uid()));
  if (copy.type === "columnas") copy.columns.forEach((c) => (c.id = uid()));
  if (copy.type === "galeria") copy.images.forEach((i) => (i.id = uid()));
  return { doc: insertBlock(doc, copy, id), newId: copy.id };
}

export function updateBlock(doc: SiteDocument, block: Block): SiteDocument {
  return { ...doc, blocks: doc.blocks.map((b) => (b.id === block.id ? block : b)) };
}
