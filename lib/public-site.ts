import { getSite } from './db';
import { prepareSite } from './site-content';
import type { Site } from './model';
import seed from '../data/seed.json';

// Only public pages may use bundled content. Writes and admin reads still require the database.
export async function loadPublicSite() {
  try {
    const { site, publishedAt } = await getSite();
    return { site, publishedAt, readOnly: false };
  } catch (error) {
    // Never log a connection string, query, or raw database error.
    const code = error instanceof Error && 'code' in error ? String(error.code) : '';
    const reason = error instanceof Error && error.message === 'Missing runtime database URL.' ? 'missing runtime database URL'
      : error instanceof Error && error.message === 'Use a restricted runtime database role.' ? 'privileged database role'
      : error instanceof Error && error.message.startsWith('Run npm run db:migrate') ? 'schema not migrated'
      : /^[A-Z0-9_]{5,30}$/.test(code) ? code : 'site content unavailable';
    console.error('Using bundled public content:', reason);
    return { site: prepareSite(structuredClone(seed) as Site), publishedAt: null, readOnly: true };
  }
}
