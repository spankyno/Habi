import type { Template } from "@/lib/templates";
import { cn } from "@/lib/utils";

/** Miniatura viva de una plantilla: se pinta con su paleta, sin imágenes. */
export function TemplatePreview({
  template,
  compact = false,
}: {
  template: Template;
  compact?: boolean;
}) {
  const { palette } = template;
  const align =
    template.layout === "centrado"
      ? "items-center text-center"
      : "items-start text-left";

  return (
    <div
      aria-hidden
      className={cn("flex h-full flex-col justify-center gap-3", align, compact ? "p-5" : "p-8")}
      style={{ background: palette.bg, color: palette.ink }}
    >
      <span
        className="inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]"
        style={{ background: palette.soft, color: palette.accent }}
      >
        {template.use}
      </span>
      <p
        className={cn(
          "font-display font-semibold leading-[1.08] tracking-tight",
          compact ? "text-xl" : "text-3xl",
          template.layout === "editorial" && "max-w-[16ch]",
        )}
      >
        {template.headline}
      </p>
      <p className={cn("max-w-[38ch] opacity-75", compact ? "text-xs" : "text-sm")}>
        {template.sub}
      </p>
      <span
        className="mt-1 inline-block rounded-full px-4 py-2 text-xs font-semibold"
        style={{ background: palette.accent, color: palette.bg }}
      >
        {template.cta}
      </span>
      <span className="mt-2 flex gap-1.5 opacity-60">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-2 rounded-full border"
            style={{ borderColor: palette.ink }}
          />
        ))}
      </span>
    </div>
  );
}
