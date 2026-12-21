import type { MetadataRoute } from 'next';
import { loadPublicSite } from '@/lib/public-site';
import { buildSitemapEntries } from '@/lib/sitemap-builder';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL || 'https://hillcharity.com';
  const { site, publishedAt } = await loadPublicSite();
  return buildSitemapEntries(site, base, publishedAt) as MetadataRoute.Sitemap;
}
