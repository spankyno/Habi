import { NextResponse } from "next/server";
import { dbError, getUserPlan, requireUser } from "@/lib/server/sites";
import { checkSiteLimit } from "@/lib/publish-rules";
import { uid, type SiteDocument } from "@/lib/site-schema";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Context) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { supabase, user } = auth;
  const { id } = await params;

  const plan = await getUserPlan(supabase, user.id);
  const { count } = await supabase
    .from("sites")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", user.id);
  const limit = checkSiteLimit(count ?? 0, plan);
  if (!limit.ok) return NextResponse.json({ error: limit.reason }, { status: 403 });

  const { data: original, error: readError } = await supabase
    .from("sites")
    .select("name, slug, template_id, content")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();
  if (readError) return dbError(readError);

  const doc = original.content as SiteDocument;
  const copy: SiteDocument = {
    ...doc,
    id: uid(),
    name: `${doc.name} (copia)`,
    slug: `${doc.slug}-copia-${uid().slice(0, 4)}`.slice(0, 60),
  };

  const { data, error } = await supabase
    .from("sites")
    .insert({
      owner_id: user.id,
      name: copy.name,
      slug: copy.slug,
      template_id: original.template_id,
      content: copy,
    })
    .select("id, slug, status")
    .single();
  if (error) return dbError(error);
  return NextResponse.json({ site: data }, { status: 201 });
}
