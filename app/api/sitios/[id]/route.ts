import { NextResponse } from "next/server";
import { dbError, parseDoc, requireUser } from "@/lib/server/sites";

type Context = { params: Promise<{ id: string }> };

/** Guardar el borrador (autoguardado del editor con sesión). */
export async function PUT(request: Request, { params }: Context) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { supabase, user } = auth;
  const { id } = await params;

  const body = await request.json().catch(() => null);
  const parsed = parseDoc(body?.doc);
  if ("error" in parsed) return parsed.error;
  const doc = parsed.doc;

  const { data, error } = await supabase
    .from("sites")
    .update({ name: doc.name || "Mi sitio", slug: doc.slug, content: doc })
    .eq("id", id)
    .eq("owner_id", user.id)
    .select("id, slug, status, updated_at")
    .single();
  if (error) return dbError(error);
  return NextResponse.json({ site: data });
}

export async function DELETE(_request: Request, { params }: Context) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { supabase, user } = auth;
  const { id } = await params;

  const { error } = await supabase
    .from("sites")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);
  if (error) return dbError(error);
  return NextResponse.json({ ok: true });
}
