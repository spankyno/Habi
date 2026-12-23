import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/config";
import { parseSiteDocument, type SiteDocument } from "@/lib/site-schema";
import { SiteRenderer } from "@/components/site-renderer";

export const revalidate = 60;

async function getPublished(slug: string): Promise<SiteDocument | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  // Plan efectivo: si el dueño ya no es Pro, se renderiza como Free
  // (marca visible) sin esperar a que republice.
  const { data, error } = await supabase.rpc("get_published", { p_slug: slug });
  const row = Array.isArray(data) ? data[0] : null;
  if (error || !row) return null;
  const parsed = parseSiteDocument(row.content);
  if (!parsed.success) return null;
  return { ...parsed.data, plan: row.effective_plan === "pro" ? "pro" : "free" };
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
