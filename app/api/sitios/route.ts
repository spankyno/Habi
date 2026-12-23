import { NextResponse } from "next/server";
import { dbError, getUserPlan, parseDoc, requireUser } from "@/lib/server/sites";
import { checkSiteLimit } from "@/lib/publish-rules";

/** Crear un sitio en la cuenta (también reclama el borrador anónimo). */
export async function POST(request: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { supabase, user } = auth;

  const body = await request.json().catch(() => null);
  const parsed = parseDoc(body?.doc);
  if ("error" in parsed) return parsed.error;
  const doc = parsed.doc;

  // Si la cuenta se creó antes de ejecutar el esquema, falta su perfil
  // y la inserción fallaría por clave ajena: se crea aquí (plan free).
  await supabase.from("profiles").upsert({ id: user.id }, { onConflict: "id", ignoreDuplicates: true });

  const plan = await getUserPlan(supabase, user.id);
  const { count } = await supabase
    .from("sites")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", user.id);
  const limit = checkSiteLimit(count ?? 0, plan);
  if (!limit.ok) return NextResponse.json({ error: limit.reason }, { status: 403 });

  const { data, error } = await supabase
    .from("sites")
    .insert({
      owner_id: user.id,
      name: doc.name || "Mi sitio",
      slug: doc.slug,
      template_id: doc.templateId,
      content: doc,
    })
    .select("id, slug, status")
    .single();
  if (error) return dbError(error);
  return NextResponse.json({ site: data }, { status: 201 });
}
