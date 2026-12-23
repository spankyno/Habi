import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { dbError, getUserPlan, parseDoc, requireUser } from "@/lib/server/sites";
import { checkPublish } from "@/lib/publish-rules";

type Context = { params: Promise<{ id: string }> };

/** Publicar: valida en servidor, guarda versión pública y marca el sitio. */
export async function POST(request: Request, { params }: Context) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { supabase, user } = auth;
  const { id } = await params;

  const body = await request.json().catch(() => null);
  const parsed = parseDoc(body?.doc);
  if ("error" in parsed) return parsed.error;
  const doc = parsed.doc;

  const plan = await getUserPlan(supabase, user.id);
  const check = checkPublish(doc, plan);
  if (!check.ok)
    return NextResponse.json(
      { error: check.reason, needsPro: Boolean(check.needsPro) },
      { status: 403 },
    );

  // El documento publicado lleva el plan real del dueño: la marca de agua
  // se decide aquí, en el servidor, no en el navegador.
  const publishedDoc = { ...doc, plan };

  const { error: saveError } = await supabase
    .from("sites")
    .update({ name: doc.name || "Mi sitio", slug: doc.slug, content: doc })
    .eq("id", id)
    .eq("owner_id", user.id);
  if (saveError) return dbError(saveError);

  const { data: version, error: versionError } = await supabase
    .from("published_versions")
    .insert({
      site_id: id,
      slug: doc.slug,
      content: publishedDoc,
      plan_at_publish: plan,
    })
    .select("id")
    .single();
  if (versionError) return dbError(versionError);

  // Solo queda viva la versión recién publicada: si el slug cambió,
  // la dirección anterior deja de servir el contenido viejo.
  await supabase
    .from("published_versions")
    .delete()
    .eq("site_id", id)
    .neq("id", version.id);

  const { error: markError } = await supabase
    .from("sites")
    .update({ status: "published", published_version_id: version.id })
    .eq("id", id)
    .eq("owner_id", user.id);
  if (markError) return dbError(markError);

  revalidatePath(`/p/${doc.slug}`);
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true, slug: doc.slug, url: `/p/${doc.slug}` });
}
