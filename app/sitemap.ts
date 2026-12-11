import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/site';

const routes = [
  '',
  '/pricing',
  '/docs',
  '/about',
  '/contact',
  '/changelog',
  '/privacy',
  '/terms',
  '/cookie-policy',
  '/login',
  '/signup',
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.7,
  }));
}
