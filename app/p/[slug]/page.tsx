import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/config";
import { parseSiteDocument, proBlockTypes, type SiteDocument } from "@/lib/site-schema";
import { SiteRenderer } from "@/components/site-renderer";

export const revalidate = 60;

async function getPublished(slug: string): Promise<SiteDocument | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("published_versions")
    .select("content, plan_at_publish")
    .eq("slug", slug)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  const parsed = parseSiteDocument(data.content);
  if (!parsed.success) return null;
  // La marca de agua depende del plan guardado al publicar, no del JSON.
  const plan = data.plan_at_publish === "pro" ? "pro" : "free";
  // El JSON lo controla el dueño: el slug es el de la URL y sin Pro no hay bloques Pro.
  const blocks =
    plan === "pro"
      ? parsed.data.blocks
      : parsed.data.blocks.filter((b) => !proBlockTypes.includes(b.type));
  return { ...parsed.data, slug, plan, blocks };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = await getPublished(slug);
  if (!doc) return { title: "Página no encontrada", robots: { index: false } };
  const title = doc.seo.title || doc.name;
  const description = doc.seo.description || undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/p/${slug}` },
    openGraph: { title, description, url: `/p/${slug}`, type: "website" },
    twitter: { card: "summary", title, description },
  };
}

export default async function PublishedPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = await getPublished(slug);
  if (!doc) notFound();

  return (
    <>
      <SiteRenderer doc={doc} />
      <p className="pb-8 text-center text-xs text-muted">
        <Link
          href={`${siteConfig.links.contacto}?asunto=${encodeURIComponent(`Denuncia de abuso: /p/${slug}`)}`}
          className="underline-offset-4 hover:underline"
        >
          Denunciar abuso
        </Link>
      </p>
    </>
  );
}
