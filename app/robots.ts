import type { MetadataRoute } from 'next';
import { buildRobotsConfig } from '@/lib/robots-builder';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.SITE_URL || 'https://hillcharity.com';
  return buildRobotsConfig(siteUrl) as MetadataRoute.Robots;
}
