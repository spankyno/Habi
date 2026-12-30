import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { supabaseAnonKey, supabaseConfigured, supabaseUrl } from "@/lib/supabase/config";

const bodySchema = z.object({
  slug: z.string().regex(/^[a-z0-9][a-z0-9-]{2,59}$/),
  blockId: z.string().min(1).max(40),
  variant: z.string().optional(),
  name: z.string().optional(),
  email: z.string().optional(),
  message: z.string().optional(),
  consent: z.boolean().optional(),
  website: z.string().optional(),
  elapsedMs: z.number().optional(),
});

/**
 * Envío público de un formulario de una página Pro.
 * Antispam: campo trampa, tiempo mínimo, consentimiento y límites en BD
 * (RPC submit_form: solo sitios publicados Pro, máximo por hora).
 */
export async function POST(request: Request) {
  if (!supabaseConfigured)
    return NextResponse.json({ error: "Formularios no disponibles." }, { status: 503 });

  const raw = await request.text();
  if (raw.length > 20_000)
    return NextResponse.json({ error: "Envío demasiado grande." }, { status: 413 });
  let json: unknown = null;
  try {
    json = JSON.parse(raw);
  } catch {
    /* se rechaza abajo */
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success)
    return NextResponse.json({ error: "Envío no válido." }, { status: 400 });
  const body = parsed.data;

  // Robots: campo trampa relleno o envío instantáneo → éxito silencioso
  if (body.website || (body.elapsedMs ?? 0) < 2500)
    return NextResponse.json({ ok: true });

  const email = (body.email ?? "").trim();
  if (!/^[^\s@?&#%<>"]+@[^\s@?&#%<>"]+\.[^\s@?&#%<>"]+$/.test(email) || email.length > 200)
    return NextResponse.json({ error: "Escribe un correo válido." }, { status: 400 });
  if (!body.consent)
    return NextResponse.json(
      { error: "Marca la casilla de consentimiento para enviar." },
      { status: 400 },
    );
  const variant = body.variant === "newsletter" ? "newsletter" : "contacto";
  const name = (body.name ?? "").trim().slice(0, 120);
  const message = (body.message ?? "").trim().slice(0, 3000);
  if (variant === "contacto" && (!name || !message))
    return NextResponse.json({ error: "Completa nombre y mensaje." }, { status: 400 });

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { error } = await supabase.rpc("submit_form", {
    p_slug: body.slug,
    p_data: { variant, blockId: body.blockId, name, email, message },
    p_consent: true,
  });
  if (error) {
    if (error.message.includes("form_rate_limited"))
      return NextResponse.json(
        { error: "Demasiados envíos seguidos. Inténtalo más tarde." },
        { status: 429 },
      );
    return NextResponse.json(
      { error: "Este formulario no está disponible." },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true });
}
