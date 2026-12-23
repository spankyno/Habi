import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";
import { supabaseAnonKey, supabaseConfigured, supabaseUrl } from "@/lib/supabase/config";

/** Sitemap con caché de 1 hora: no quema cuota de Supabase ni de Vercel.
 *  Incluye las páginas publicadas (máx. 1000) para que Google las descubra. */
export const revalidate = 3600;

async function publishedSlugs(): Promise<{ slug: string; created_at: string }[]> {
  if (!supabaseConfigured) return [];
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/published_versions?select=slug,created_at&order=created_at.desc&limit=1000`,
      {
        headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}` },
        next: { revalidate: 3600 },
      },
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as { slug: string; created_at: string }[];
    const seen = new Set<string>();
    return rows.filter((r) => (seen.has(r.slug) ? false : (seen.add(r.slug), true)));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/crear", priority: 0.9 },
    { path: "/pro", priority: 0.8 },
    { path: "/acerca-de", priority: 0.7 },
    { path: "/privacidad", priority: 0.3 },
    { path: "/licencia", priority: 0.3 },
  ];
  const published = await publishedSlugs();
  return [
    ...routes.map((r) => ({
      url: `${siteConfig.url}${r.path}`,
      changeFrequency: "monthly" as const,
      priority: r.priority,
    })),
    ...published.map((p) => ({
      url: `${siteConfig.url}/p/${p.slug}`,
      lastModified: p.created_at,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
