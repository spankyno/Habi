import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseSiteDocument, type SiteDocument } from "@/lib/site-schema";
import type { PlanId } from "@/lib/config";

/** Ayudantes de servidor: sesión, plan y validación. RLS hace el resto. */

export async function requireUser() {
  const supabase = await createClient();
  if (!supabase)
    return { error: NextResponse.json({ error: "Cuentas no configuradas todavía." }, { status: 503 }) };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return { error: NextResponse.json({ error: "Inicia sesión para continuar." }, { status: 401 }) };
  return { supabase, user };
}

export async function getUserPlan(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  userId: string,
): Promise<PlanId> {
  const { data } = await supabase.from("profiles").select("plan").eq("id", userId).single();
  return data?.plan === "pro" ? "pro" : "free";
}

export function parseDoc(input: unknown): { doc: SiteDocument } | { error: NextResponse } {
  if (JSON.stringify(input ?? "").length > 3_000_000)
    return {
      error: NextResponse.json(
        { error: "El sitio pesa demasiado. Reduce el tamaño de las imágenes." },
        { status: 413 },
      ),
    };
  const parsed = parseSiteDocument(input);
  if (!parsed.success)
    return {
      error: NextResponse.json(
        { error: "El contenido del sitio no es válido." },
        { status: 400 },
      ),
    };
  return { doc: parsed.data };
}

export function dbError(error: { message: string; code?: string }): NextResponse {
  if (error.message.includes("site_limit_reached"))
    return NextResponse.json(
      { error: "Has alcanzado el límite de sitios de tu plan." },
      { status: 403 },
    );
  if (error.message.includes("publish_rate_limited"))
    return NextResponse.json(
      { error: "Has publicado demasiadas veces. Espera un rato." },
      { status: 429 },
    );
  if (error.code === "23505")
    return NextResponse.json(
      { error: "Esa dirección ya está en uso. Elige otro slug." },
      { status: 409 },
    );
  return NextResponse.json({ error: "Algo ha fallado al guardar. Inténtalo de nuevo." }, { status: 500 });
}
