"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Columns3,
  Copy,
  Download,
  Eye,
  GripVertical,
  ImageIcon,
  LayoutTemplate,
  Link2,
  CalendarDays,
  Code2,
  CreditCard,
  Lock,
  Mail,
  MapPin,
  Minus,
  Monitor,
  MousePointerClick,
  Play,
  Plus,
  Redo2,
  Smartphone,
  Square,
  Tablet,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { getTemplate } from "@/lib/templates";
import {
  createBlock,
  fontPairs,
  palettes,
  parseSiteDocument,
  slugify,
  templateToDocument,
  type Block,
  type BlockType,
  type SiteDocument,
} from "@/lib/site-schema";
import {
  duplicateBlock,
  insertBlock,
  moveBlock,
  removeBlock,
  reorderBlock,
  updateBlock,
} from "@/lib/editor-ops";
import { SiteRenderer } from "@/components/site-renderer";
import { BlockFields, Field, Segmented, inputClass } from "@/components/editor/block-fields";
import { Button, buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

export const SITE_KEY = "habi-sitio-v1";
const DRAFT_KEY = "habi-borrador";

type Device = "escritorio" | "tablet" | "movil";
type PanelTab = "elemento" | "diseno" | "sitio" | "anadir";

const blockTypes: { type: BlockType; label: string; icon: React.ReactNode; pro?: boolean }[] = [
  { type: "texto", label: "Texto", icon: <Type aria-hidden className="size-5" /> },
  { type: "imagen", label: "Imagen", icon: <ImageIcon aria-hidden className="size-5" /> },
  { type: "boton", label: "Botón", icon: <MousePointerClick aria-hidden className="size-5" /> },
  { type: "social", label: "Enlaces sociales", icon: <Link2 aria-hidden className="size-5" /> },
  { type: "separador", label: "Separador", icon: <Minus aria-hidden className="size-5" /> },
  { type: "contenedor", label: "Contenedor", icon: <Square aria-hidden className="size-5" /> },
  { type: "columnas", label: "Columnas", icon: <Columns3 aria-hidden className="size-5" /> },
  { type: "galeria", label: "Galería", icon: <LayoutTemplate aria-hidden className="size-5" /> },
  { type: "video", label: "Vídeo", icon: <Play aria-hidden className="size-5" /> },
  { type: "formulario", label: "Formulario", icon: <Mail aria-hidden className="size-5" />, pro: true },
  { type: "mapa", label: "Mapa", icon: <MapPin aria-hidden className="size-5" />, pro: true },
  { type: "calendario", label: "Calendario", icon: <CalendarDays aria-hidden className="size-5" />, pro: true },
  { type: "pago", label: "Pago Stripe", icon: <CreditCard aria-hidden className="size-5" />, pro: true },
  { type: "embed", label: "Embed", icon: <Code2 aria-hidden className="size-5" />, pro: true },
];

const blockLabel = (type: BlockType) => blockTypes.find((b) => b.type === type)?.label ?? type;

function loadInitial(search: URLSearchParams): SiteDocument {
  const template = getTemplate(search.get("plantilla") ?? undefined);
  try {
    if (search.get("nuevo") === "1") {
      const raw = localStorage.getItem(DRAFT_KEY);
      const draft = raw ? (JSON.parse(raw) as { siteName?: string }) : null;
      return templateToDocument(template, draft?.siteName ?? "");
    }
    const saved = localStorage.getItem(SITE_KEY);
    if (saved) {
      const parsed = parseSiteDocument(JSON.parse(saved));
      if (parsed.success) return parsed.data;
    }
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const draft = JSON.parse(raw) as { templateId?: string; siteName?: string };
      return templateToDocument(getTemplate(draft.templateId), draft.siteName ?? "");
    }
  } catch {
    /* almacenamiento no disponible o borrador ilegible */
  }
  return templateToDocument(template);
}

export function Editor() {
  const router = useRouter();
  const search = useSearchParams();
  const [doc, setDoc] = useState<SiteDocument | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<PanelTab>("elemento");
  const [device, setDevice] = useState<Device>("escritorio");
  const [preview, setPreview] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [savedAt, setSavedAt] = useState<string>("");
  const [notice, setNotice] = useState("");
  const [siteId, setSiteId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [publishError, setPublishError] = useState("");
  const past = useRef<SiteDocument[]>([]);
  const future = useRef<SiteDocument[]>([]);
  const [, setHistoryTick] = useState(0);
  const lastPush = useRef(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const params = new URLSearchParams(search.toString());
      const supabase = createClient();
      if (supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!cancelled && session) setUserEmail(session.user.email ?? "");
        const sitio = params.get("sitio");
        if (sitio && session) {
          const { data } = await supabase
            .from("sites")
            .select("id, content")
            .eq("id", sitio)
            .single();
          const parsed = data ? parseSiteDocument(data.content) : null;
          if (!cancelled && data && parsed?.success) {
            setSiteId(data.id);
            setDoc(parsed.data);
            setSelectedId(parsed.data.blocks[1]?.id ?? parsed.data.blocks[0]?.id ?? null);
            return;
          }
          if (!cancelled) setNotice("No se pudo cargar ese sitio de tu cuenta; se muestra tu borrador local.");
        }
      }
      if (cancelled) return;
      const initial = loadInitial(params);
      setDoc(initial);
      setSelectedId(initial.blocks[1]?.id ?? initial.blocks[0]?.id ?? null);
      if (params.get("nuevo") === "1") router.replace("/editor");
    })();
    return () => {
      cancelled = true;
    };
    // Solo al montar: el documento vive en el editor desde ahí.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Autoguardado local con pequeña espera tras cada cambio. */
  useEffect(() => {
    if (!doc) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(SITE_KEY, JSON.stringify(doc));
        setSavedAt(
          new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
        );
      } catch {
        setNotice("El borrador no cabe en el almacenamiento del navegador. Exporta una copia en JSON.");
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [doc]);

  /* Con sesión y sitio en la cuenta, autoguardado también en Supabase. */
  useEffect(() => {
    if (!doc || !siteId) return;
    const timer = setTimeout(() => {
      void fetch(`/api/sitios/${siteId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc }),
      }).then((res) => {
        if (!res.ok) setNotice("No se pudo guardar en tu cuenta; el borrador local está a salvo.");
      }).catch(() => setNotice("Sin conexión: el borrador local está a salvo."));
    }, 1400);
    return () => clearTimeout(timer);
  }, [doc, siteId]);

  const commit = useCallback(
    (next: SiteDocument, structural = false) => {
      setDoc((current) => {
        if (!current) return next;
        const now = Date.now();
        if (structural || now - lastPush.current > 900) {
          past.current = [...past.current.slice(-59), current];
          future.current = [];
          lastPush.current = now;
          setHistoryTick((n) => n + 1);
        }
        return next;
      });
    },
    [],
  );

  const undo = useCallback(() => {
    setDoc((current) => {
      const previous = past.current[past.current.length - 1];
      if (!current || !previous) return current;
      past.current = past.current.slice(0, -1);
      future.current = [current, ...future.current];
      setHistoryTick((n) => n + 1);
      return previous;
    });
  }, []);

  const redo = useCallback(() => {
    setDoc((current) => {
      const next = future.current[0];
      if (!current || !next) return current;
      future.current = future.current.slice(1);
      past.current = [...past.current, current];
      setHistoryTick((n) => n + 1);
      return next;
    });
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey)) {
        e.preventDefault();
        redo();
      } else if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        setNotice("Borrador guardado en este navegador.");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const selected = useMemo(
    () => doc?.blocks.find((b) => b.id === selectedId) ?? null,
    [doc, selectedId],
  );

  if (!doc) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-paper">
        <p className="text-muted">Cargando tu borrador…</p>
      </div>
    );
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    commit(reorderBlock(doc!, String(active.id), String(over.id)), true);
  }

  function addBlock(type: BlockType) {
    const block = createBlock(type);
    commit(insertBlock(doc!, block, selectedId ?? undefined), true);
    setSelectedId(block.id);
    setTab("elemento");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc!.slug || "habi-sitio"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importJson(file: File | undefined) {
    if (!file) return;
    try {
      if (file.size > 3_000_000) throw new Error("too-big");
      const parsed = parseSiteDocument(JSON.parse(await file.text()));
      if (!parsed.success) {
        setNotice("Ese archivo no es un sitio de Habi válido.");
        return;
      }
      commit(parsed.data, true);
      setSelectedId(parsed.data.blocks[0]?.id ?? null);
      setNotice("Sitio importado. Revisa el contenido antes de publicar.");
    } catch {
      setNotice("No se pudo leer el archivo JSON.");
    }
  }

  async function publish() {
    setPublishError("");
    setPublishedUrl(null);
    if (!supabaseConfigured || !userEmail) {
      setPublishOpen(true);
      return;
    }
    setPublishing(true);
    try {
      let id = siteId;
      if (!id) {
        // Reclama el borrador anónimo: se crea el sitio en la cuenta.
        const created = await fetch("/api/sitios", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ doc }),
        });
        const data = (await created.json().catch(() => null)) as
          | { site?: { id: string }; error?: string }
          | null;
        if (!created.ok || !data?.site) {
          setPublishError(data?.error ?? "No se pudo guardar el sitio en tu cuenta.");
          setPublishOpen(true);
          return;
        }
        id = data.site.id;
        setSiteId(id);
      }
      const res = await fetch(`/api/sitios/${id}/publicar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc }),
      });
      const data = (await res.json().catch(() => null)) as
        | { url?: string; error?: string }
        | null;
      if (!res.ok || !data?.url) {
        setPublishError(data?.error ?? "No se pudo publicar. Inténtalo de nuevo.");
      } else {
        setPublishedUrl(`${window.location.origin}${data.url}`);
      }
      setPublishOpen(true);
    } finally {
      setPublishing(false);
    }
  }

  const deviceWidth = device === "movil" ? 390 : device === "tablet" ? 768 : 1100;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-paper text-ink">
      {/* Barra superior del editor */}
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3 sm:px-4">
        <Link
          href="/crear"
          aria-label="Volver a elegir plantilla"
          className="inline-flex size-9 items-center justify-center rounded-full hover:bg-surface"
        >
          <ArrowLeft aria-hidden className="size-5" />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight">{doc.name || "Mi sitio"}</p>
          <p className="text-xs leading-tight text-muted" role="status">
            {savedAt
              ? `Guardado ${savedAt} · ${siteId ? "en tu cuenta" : "en este navegador"}`
              : userEmail
                ? `Sesión: ${userEmail}`
                : "Borrador sin registro"}
            {doc.plan === "pro" && " · Plantilla Pro"}
          </p>
        </div>

        <div className="mx-auto hidden items-center gap-1 sm:flex" role="group" aria-label="Tamaño de la vista previa">
          {(
            [
              ["escritorio", Monitor, "Escritorio"],
              ["tablet", Tablet, "Tablet"],
              ["movil", Smartphone, "Móvil"],
            ] as const
          ).map(([value, Icon, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={device === value}
              aria-label={`Vista ${label}`}
              onClick={() => setDevice(value)}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-full transition-colors duration-[180ms]",
                device === value ? "bg-ink text-paper" : "hover:bg-surface",
              )}
            >
              <Icon aria-hidden className="size-4" />
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-1 sm:ml-0">
          <button
            type="button"
            aria-label="Deshacer (Ctrl+Z)"
            disabled={past.current.length === 0}
            onClick={undo}
            className="inline-flex size-9 items-center justify-center rounded-full hover:bg-surface disabled:opacity-35"
          >
            <Undo2 aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Rehacer (Ctrl+Y)"
            disabled={future.current.length === 0}
            onClick={redo}
            className="inline-flex size-9 items-center justify-center rounded-full hover:bg-surface disabled:opacity-35"
          >
            <Redo2 aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setPreview(true)}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "hidden sm:inline-flex")}
          >
            <Eye aria-hidden /> Vista previa
          </button>
          {userEmail && (
            <Link
              href="/mis-sitios"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Mis sitios
            </Link>
          )}
          <Button type="button" size="sm" disabled={publishing} onClick={() => void publish()}>
            {publishing ? "Publicando…" : "Publicar"}
          </Button>
        </div>
      </header>

      {notice && (
        <p role="status" className="flex shrink-0 items-center justify-between gap-4 bg-accent-soft px-4 py-2 text-sm">
          {notice}
          <button type="button" aria-label="Cerrar aviso" onClick={() => setNotice("")}>
            <X aria-hidden className="size-4" />
          </button>
        </p>
      )}

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Lienzo */}
        <section
          aria-label="Lienzo de tu página"
          className="min-h-0 flex-1 overflow-y-auto bg-surface/70 p-3 sm:p-6"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="mx-auto overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-[max-width] duration-[180ms]"
            style={{ maxWidth: deviceWidth }}
            onClick={(e) => e.stopPropagation()}
          >
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={doc.blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                <SiteRenderer
                  doc={doc}
                  editing
                  blockWrapper={(block, node) => (
                    <SortableBlock
                      block={block}
                      selected={block.id === selectedId}
                      onSelect={() => {
                        setSelectedId(block.id);
                        setTab("elemento");
                      }}
                      onMove={(dir) => commit(moveBlock(doc, block.id, dir), true)}
                      onDuplicate={() => {
                        const result = duplicateBlock(doc, block.id);
                        commit(result.doc, true);
                        setSelectedId(result.newId);
                      }}
                      onDelete={() => {
                        commit(removeBlock(doc, block.id), true);
                        setSelectedId(null);
                      }}
                    >
                      {node}
                    </SortableBlock>
                  )}
                />
              </SortableContext>
            </DndContext>
          </div>
          <div className="mx-auto mt-4 flex max-w-[1100px] justify-center">
            <button
              type="button"
              onClick={() => setTab("anadir")}
              className="inline-flex items-center gap-2 rounded-full border border-dashed border-muted bg-paper px-5 py-2.5 text-sm font-medium transition-colors duration-[180ms] hover:border-accent hover:text-accent"
            >
              <Plus aria-hidden className="size-4" /> Añadir bloque
            </button>
          </div>
        </section>

        {/* Panel contextual: lateral en escritorio, inferior en móvil */}
        <aside
          aria-label="Panel de edición"
          className="flex h-[46dvh] shrink-0 flex-col border-t border-line bg-paper lg:h-auto lg:w-[360px] lg:border-l lg:border-t-0"
        >
          <div className="flex shrink-0 gap-1 border-b border-line p-2" role="tablist" aria-label="Secciones del panel">
            {(
              [
                ["anadir", "Añadir"],
                ["elemento", "Elemento"],
                ["diseno", "Diseño"],
                ["sitio", "Sitio"],
              ] as [PanelTab, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                onClick={() => setTab(value)}
                className={cn(
                  "flex-1 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-[180ms]",
                  tab === value ? "bg-ink text-paper" : "text-muted hover:bg-surface hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {tab === "anadir" && (
              <div>
                <p className="text-sm text-muted">
                  Se añade {selected ? `después de «${blockLabel(selected.type)}»` : "al final de la página"}.
                </p>
                <ul className="mt-4 grid grid-cols-3 gap-2">
                  {blockTypes.map((b) => (
                    <li key={b.type}>
                      <button
                        type="button"
                        onClick={() => addBlock(b.type)}
                        className="flex w-full flex-col items-center gap-2 rounded-2xl border border-line px-2 py-4 text-xs font-medium transition-colors duration-[180ms] hover:border-accent hover:text-accent"
                      >
                        {b.icon}
                        {b.label}
                        {b.pro && (
                          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">
                            Pro
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === "elemento" &&
              (selected ? (
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="font-display text-xl font-semibold">{blockLabel(selected.type)}</h2>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        aria-label="Duplicar bloque"
                        className="inline-flex size-9 items-center justify-center rounded-full hover:bg-surface"
                        onClick={() => {
                          const result = duplicateBlock(doc, selected.id);
                          commit(result.doc, true);
                          setSelectedId(result.newId);
                        }}
                      >
                        <Copy aria-hidden className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Borrar bloque"
                        className="inline-flex size-9 items-center justify-center rounded-full hover:bg-surface"
                        onClick={() => {
                          commit(removeBlock(doc, selected.id), true);
                          setSelectedId(null);
                        }}
                      >
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    </div>
                  </div>
                  <BlockFields
                    block={selected}
                    onChange={(block) => commit(updateBlock(doc, block))}
                  />
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-muted">
                  Toca un bloque de la página para editarlo aquí, o añade uno nuevo con el botón
                  «+». Arrastra desde el asa para reordenar; también puedes usar las flechas del
                  bloque seleccionado.
                </p>
              ))}

            {tab === "diseno" && (
              <DesignPanel doc={doc} onChange={(next) => commit(next)} />
            )}

            {tab === "sitio" && (
              <div className="space-y-5">
                <Field label="Nombre del sitio">
                  <input
                    className={inputClass}
                    value={doc.name}
                    maxLength={80}
                    onChange={(e) => commit({ ...doc, name: e.target.value })}
                  />
                </Field>
                <Field label="Dirección (slug)">
                  <input
                    className={inputClass}
                    value={doc.slug}
                    maxLength={60}
                    onChange={(e) => commit({ ...doc, slug: slugify(e.target.value) })}
                  />
                </Field>
                <p className="-mt-3 break-all text-xs text-muted">
                  Tu URL será habi-unera.vercel.app/p/{doc.slug || "tu-sitio"}
                </p>
                <Field label="Título SEO">
                  <input
                    className={inputClass}
                    value={doc.seo.title}
                    maxLength={120}
                    onChange={(e) => commit({ ...doc, seo: { ...doc.seo, title: e.target.value } })}
                  />
                </Field>
                <Field label="Descripción SEO">
                  <textarea
                    className={inputClass}
                    rows={3}
                    value={doc.seo.description}
                    maxLength={300}
                    onChange={(e) =>
                      commit({ ...doc, seo: { ...doc.seo, description: e.target.value } })
                    }
                  />
                </Field>
                <p className="text-xs text-muted">
                  {doc.seo.description.length}/300 caracteres. Se usará al compartir tu página.
                </p>
                <div className="space-y-2 border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={exportJson}
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
                  >
                    <Download aria-hidden /> Exportar copia en JSON
                  </button>
                  <label
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "w-full cursor-pointer",
                    )}
                  >
                    <Upload aria-hidden /> Importar un sitio JSON
                    <input
                      type="file"
                      accept="application/json,.json"
                      className="sr-only"
                      onChange={(e) => void importJson(e.target.files?.[0])}
                    />
                  </label>
                  <button
                    type="button"
                    className="w-full py-2 text-sm font-medium text-accent underline-offset-4 hover:underline"
                    onClick={() => {
                      if (window.confirm("¿Empezar de cero con la plantilla original? Se perderá el borrador actual.")) {
                        const fresh = templateToDocument(getTemplate(doc.templateId), doc.name);
                        commit(fresh, true);
                        setSelectedId(fresh.blocks[0]?.id ?? null);
                      }
                    }}
                  >
                    Restablecer la plantilla
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Vista previa a pantalla completa */}
      {preview && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-paper" role="dialog" aria-label="Vista previa de tu página">
          <button
            type="button"
            onClick={() => setPreview(false)}
            className="fixed right-4 top-4 z-10 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper shadow"
          >
            <X aria-hidden className="size-4" /> Salir de la vista previa
          </button>
          <SiteRenderer doc={doc} editing />
        </div>
      )}

      {/* Publicar: cuenta, reclamación del borrador y URL en vivo */}
      {publishOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="publicar-titulo">
          <div className="w-full max-w-md rounded-3xl bg-paper p-7">
            {publishedUrl ? (
              <>
                <h2 id="publicar-titulo" className="font-display text-3xl font-semibold tracking-tight">
                  Tu página está en línea
                </h2>
                <p className="mt-3 break-all leading-relaxed text-muted">{publishedUrl}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={buttonVariants()}
                    onClick={() => {
                      void navigator.clipboard?.writeText(publishedUrl);
                      setNotice("URL copiada.");
                      setPublishOpen(false);
                    }}
                  >
                    Copiar URL
                  </button>
                  <Link href={publishedUrl} target="_blank" className={buttonVariants({ variant: "outline" })}>
                    Ver página
                  </Link>
                  <Link href="/mis-sitios" className={buttonVariants({ variant: "ghost" })}>
                    Mis sitios
                  </Link>
                </div>
              </>
            ) : publishError ? (
              <>
                <h2 id="publicar-titulo" className="font-display text-3xl font-semibold tracking-tight">
                  No se ha publicado
                </h2>
                <p role="alert" className="mt-3 leading-relaxed text-muted">{publishError}</p>
                <div className="mt-6 flex gap-2">
                  <Link href="/pro" className={cn(buttonVariants(), "flex-1")}>
                    Ver plan Pro
                  </Link>
                  <button type="button" className={buttonVariants({ variant: "outline" })} onClick={() => setPublishOpen(false)}>
                    Seguir editando
                  </button>
                </div>
              </>
            ) : !supabaseConfigured ? (
              <>
                <h2 id="publicar-titulo" className="font-display text-3xl font-semibold tracking-tight">
                  Falta conectar las cuentas
                </h2>
                <p className="mt-3 leading-relaxed text-muted">
                  Este despliegue aún no tiene Supabase configurado (pasos en el README, «Fase 3»).
                  Tu borrador está guardado en este navegador y no se perderá.
                </p>
                <Button type="button" className="mt-6 w-full" onClick={() => setPublishOpen(false)}>
                  Seguir editando
                </Button>
              </>
            ) : (
              <>
                <h2 id="publicar-titulo" className="font-display text-3xl font-semibold tracking-tight">
                  Un paso: tu cuenta
                </h2>
                <p className="mt-3 leading-relaxed text-muted">
                  Entra con Google o con un enlace mágico y tu borrador se vinculará a la cuenta
                  sin perder nada. Tu página quedará en{" "}
                  <span className="break-all font-medium text-ink">
                    habi-unera.vercel.app/p/{doc.slug || "tu-sitio"}
                  </span>
                  .
                </p>
                {doc.plan === "pro" && (
                  <p className="mt-3 flex gap-2 text-sm text-muted">
                    <Lock aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
                    Usas una plantilla Pro: puedes seguir editándola gratis; solo se pedirá mejorar
                    el plan al publicar.
                  </p>
                )}
                {doc.plan === "free" && (
                  <p className="mt-3 text-sm text-muted">
                    En Free tu página llevará la marca discreta «Hecho con Habi», como ves al final
                    del lienzo.
                  </p>
                )}
                <div className="mt-6 flex gap-2">
                  <Link href="/entrar?next=/mis-sitios" className={cn(buttonVariants(), "flex-1")}>
                    Entrar y publicar
                  </Link>
                  <button
                    type="button"
                    className={buttonVariants({ variant: "outline" })}
                    onClick={() => setPublishOpen(false)}
                  >
                    Ahora no
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SortableBlock({
  block,
  selected,
  onSelect,
  onMove,
  onDuplicate,
  onDelete,
  children,
}: {
  block: Block;
  selected: boolean;
  onSelect: () => void;
  onMove: (dir: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group relative rounded-xl outline-offset-2 transition-shadow duration-[180ms]",
        selected && "outline outline-2 outline-accent",
        isDragging && "z-10 opacity-80 shadow-lg",
      )}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {selected && (
        <div
          className="absolute -top-4 right-2 z-20 flex items-center gap-0.5 rounded-full bg-ink p-1 text-paper shadow"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label={`Arrastrar bloque ${blockLabel(block.type)} para reordenar`}
            className="inline-flex size-7 cursor-grab items-center justify-center rounded-full hover:bg-white/15 active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical aria-hidden className="size-4" />
          </button>
          <button type="button" aria-label="Subir bloque" className="inline-flex size-7 items-center justify-center rounded-full hover:bg-white/15" onClick={() => onMove(-1)}>
            <ChevronUp aria-hidden className="size-4" />
          </button>
          <button type="button" aria-label="Bajar bloque" className="inline-flex size-7 items-center justify-center rounded-full hover:bg-white/15" onClick={() => onMove(1)}>
            <ChevronDown aria-hidden className="size-4" />
          </button>
          <button type="button" aria-label="Duplicar bloque" className="inline-flex size-7 items-center justify-center rounded-full hover:bg-white/15" onClick={onDuplicate}>
            <Copy aria-hidden className="size-3.5" />
          </button>
          <button type="button" aria-label="Borrar bloque" className="inline-flex size-7 items-center justify-center rounded-full hover:bg-white/15" onClick={onDelete}>
            <Trash2 aria-hidden className="size-3.5" />
          </button>
        </div>
      )}
      {children}
    </div>
  );
}

function DesignPanel({
  doc,
  onChange,
}: {
  doc: SiteDocument;
  onChange: (doc: SiteDocument) => void;
}) {
  const s = doc.style;
  const setStyle = (patch: Partial<SiteDocument["style"]>) =>
    onChange({ ...doc, style: { ...s, ...patch } });

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Paleta</legend>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {palettes.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={s.paletteId === p.id}
              onClick={() =>
                setStyle({ paletteId: p.id, bg: p.bg, ink: p.ink, accent: p.accent, soft: p.soft })
              }
              className={cn(
                "rounded-2xl border p-2 text-left transition-colors duration-[180ms]",
                s.paletteId === p.id ? "border-accent ring-1 ring-accent" : "border-line hover:border-muted",
              )}
            >
              <span className="flex gap-1" aria-hidden>
                <span className="size-4 rounded-full border border-black/10" style={{ background: p.bg }} />
                <span className="size-4 rounded-full" style={{ background: p.accent }} />
                <span className="size-4 rounded-full" style={{ background: p.ink }} />
              </span>
              <span className="mt-1.5 block text-[11px] font-medium">{p.name}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-3 gap-3">
        {(
          [
            ["bg", "Fondo"],
            ["ink", "Texto"],
            ["accent", "Acento"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</span>
            <span className="mt-1.5 flex items-center gap-2 rounded-xl border border-line px-2 py-1.5">
              <input
                type="color"
                aria-label={`Color de ${label.toLowerCase()}`}
                value={s[key]}
                onChange={(e) => setStyle({ [key]: e.target.value, paletteId: "personalizada" })}
                className="size-7 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span className="text-[11px] uppercase text-muted">{s[key]}</span>
            </span>
          </label>
        ))}
      </div>

      <Segmented
        label="Tipografía"
        value={s.fontPair}
        onChange={(fontPair) => setStyle({ fontPair })}
        options={(Object.keys(fontPairs) as (keyof typeof fontPairs)[]).map((key) => ({
          value: key,
          label: fontPairs[key].name.split(" (")[0],
        }))}
      />
      <Segmented
        label="Espaciado general"
        value={s.density}
        onChange={(density) => setStyle({ density })}
        options={[
          { value: "compacta", label: "Compacto" },
          { value: "normal", label: "Normal" },
          { value: "amplia", label: "Amplio" },
        ]}
      />
      <Segmented
        label="Ancho del contenido"
        value={s.width}
        onChange={(width) => setStyle({ width })}
        options={[
          { value: "estrecho", label: "Estrecho" },
          { value: "normal", label: "Normal" },
          { value: "ancho", label: "Ancho" },
        ]}
      />
      <Segmented
        label="Fondo"
        value={s.pattern}
        onChange={(pattern) => setStyle({ pattern })}
        options={[
          { value: "ninguno", label: "Liso" },
          { value: "puntos", label: "Puntos" },
          { value: "lineas", label: "Líneas" },
        ]}
      />
    </div>
  );
}
