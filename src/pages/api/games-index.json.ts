import type { APIRoute } from 'astro';
import { getGamesCatalog } from '../../lib/playgama';

export const GET: APIRoute = async () => {
  const catalog = await getGamesCatalog();
  const compact = catalog.games.map((g) => ({
    id: g.id,
    slug: g.slug,
    title: g.title,
    thumbnail: g.thumbnail,
    categories: g.categories.slice(0, 6),
  }));

  return new Response(JSON.stringify(compact), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
