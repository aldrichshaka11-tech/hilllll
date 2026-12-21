import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { loadPublicSite } from '@/lib/public-site';
import { SiteView } from '@/components/site-view';
import { FaqContent } from '@/components/faq-content';
import { faqPage } from '@/lib/faq';
import { buildPageMetadata } from '@/lib/seo-metadata';
import { generatePageStructuredData, serializeJsonLd } from '@/lib/structured-data';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug?: string[] }> };

const getCachedPublishedSite = cache(loadPublicSite);

const findPageForRoute = cache(async (route: string) => {
  const { site, readOnly } = await getCachedPublishedSite();
  const page = route === '/faq' ? faqPage() : site.pages.find(p => p.path === route);
  return { site, page, readOnly };
});

async function findPage(params: Props['params']) {
  const { slug } = await params;
  const route = '/' + (slug || []).join('/');
  if (route === '/index.html' || route === '/index') permanentRedirect('/');
  if (route.endsWith('.html')) permanentRedirect(route.slice(0, -5));
  return findPageForRoute(route);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await findPage(params);
  if (!page || page.hidden) notFound();
  return buildPageMetadata(page, process.env.SITE_URL || 'http://localhost:3000');
}

export default async function PublicPage({ params }: Props) {
  const { site, page, readOnly } = await findPage(params);
  if (!page || page.hidden) notFound();
  const origin = process.env.SITE_URL || 'http://localhost:3000';
  const structuredData = page.path !== '/faq' ? generatePageStructuredData(page, site, origin) : null;
  const viewSite = { ...site, media: [], pages: site.pages.map(p => ({ ...p, sections: [], sourceUrl: '' })) };
  // Use the charity's local calendar on the server so the banner hydrates consistently.
  const isDecember = page.path === '/' &&
    new Intl.DateTimeFormat('en-IN', { month: 'numeric', timeZone: 'Asia/Kolkata' }).format() === '12';

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />
      )}
      <SiteView
        site={viewSite}
        readOnly={readOnly}
        page={page}
        isDecember={isDecember}
      >
        {page.path === '/faq' && <FaqContent site={site} />}
      </SiteView>
    </>
  );
}
