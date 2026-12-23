import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Vuelta desde Google o desde el enlace mágico: canjea el código por sesión. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/mis-sitios";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/mis-sitios";

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }
  return NextResponse.redirect(`${origin}/entrar?error=1`);
}
