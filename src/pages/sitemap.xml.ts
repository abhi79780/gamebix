import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getGamesCatalog } from '../lib/playgama';
import { HOME_CATEGORY_TILES } from '../lib/categories';

const SITE_URL = 'https://www.gamebix.website';

export const GET: APIRoute = async () => {
  const catalog = await getGamesCatalog();
  const articles = await getCollection('editorial');

  const staticRoutes = [
    '/',
    '/games',
    '/trending',
    '/new-games',
    '/categories',
    '/collections',
    '/blog',
    '/blog/game-guides',
    '/blog/game-reviews',
    '/blog/gaming-tips',
    '/2-player-games',
    '/support',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/cookie-policy',
    '/disclaimer',
  ];

  const categorySlugs = new Set<string>();
  for (const cat of HOME_CATEGORY_TILES) {
    if (cat.slug !== 'more') {
      categorySlugs.add(cat.slug);
    }
  }
  for (const cat of catalog.categories) {
    categorySlugs.add(cat);
  }

  const urls = [
    ...staticRoutes,
    ...articles.map((a) => `/blog/${a.id.replace(/\.md$/, '')}`),
    ...Array.from(categorySlugs).map((c) => `/category/${c}`),
    ...catalog.games.map((g) => `/games/${g.slug}`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (path) => `  <url>
    <loc>${SITE_URL}${path}</loc>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
