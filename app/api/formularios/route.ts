import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseConfigured, supabaseUrl } from "@/lib/supabase/config";

/**
 * Envío público de un formulario de una página Pro.
 * Antispam: campo trampa, tiempo mínimo, consentimiento y límites en BD
 * (RPC submit_form: solo sitios publicados Pro, máximo por hora).
 */
export async function POST(request: Request) {
  if (!supabaseConfigured)
    return NextResponse.json({ error: "Formularios no disponibles." }, { status: 503 });

  const raw = await request.text();
  if (raw.length > 20000)
    return NextResponse.json({ error: "Envío demasiado grande." }, { status: 413 });
  let parsed: unknown = null;
  try { parsed = JSON.parse(raw); } catch { /* body null */ }
  const body = parsed as {
    slug?: string;
    blockId?: string;
    variant?: string;
    name?: string;
    email?: string;
    message?: string;
    consent?: boolean;
    website?: string;
    elapsedMs?: number;
  } | null;
  const isStr = (v: unknown) => v === undefined || typeof v === "string";
  if (
    !body || typeof body !== "object" ||
    typeof body.slug !== "string" || typeof body.blockId !== "string" ||
    !isStr(body.name) || !isStr(body.email) || !isStr(body.message) ||
    !isStr(body.variant) || !isStr(body.website) ||
    typeof body.consent !== "boolean" ||
    (body.elapsedMs !== undefined && typeof body.elapsedMs !== "number")
  )
    return NextResponse.json({ error: "Envío no válido." }, { status: 400 });

  // Robots: campo trampa relleno o envío instantáneo → éxito silencioso
  if (body.website || (body.elapsedMs ?? 0) < 2500)
    return NextResponse.json({ ok: true });

  const email = (body.email ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200)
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
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "";
  const ipHash = ip
    ? createHash("sha256").update(`${body.slug}:${ip}`).digest("hex")
    : "";
  const { error } = await supabase.rpc("submit_form", {
    p_slug: body.slug,
    p_data: { variant, blockId: body.blockId, name, email, message },
    p_consent: true,
    p_ip_hash: ipHash,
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
