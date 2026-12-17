export interface PlaygamaControls {
  desktop?: string[];
  mobile?: string[];
}

export interface GameItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  gameURL: string;
  thumbnail: string;
  icon: string;
  categories: string[];
  orientation?: string;
  playCount?: number;
  controlsText?: string;
  controls?: PlaygamaControls;
}

export function formatPlayCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, '')}M Plays`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(0)}K Plays`;
  }
  return `${count} Plays`;
}

export type CatalogStatus = 'ok' | 'missing_clid' | 'api_error' | 'empty';

export interface CatalogResult {
  games: GameItem[];
  categories: string[];
  status: CatalogStatus;
  message?: string;
}

const PLAYGAMA_EXPORT_ENDPOINT = 'https://playgama.com/api/v1/games/export-list';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getClid(): string {
  const fromImportMeta =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.PLAYGAMA_CLID as string | undefined)
      : undefined;
  const fromProcess =
    typeof process !== 'undefined' && process.env
      ? process.env.PLAYGAMA_CLID
      : undefined;
  return (fromImportMeta || fromProcess || '').trim();
}

export function getContactEmail(): string {
  const fromImportMeta =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.CONTACT_EMAIL as string | undefined)
      : undefined;
  const fromProcess =
    typeof process !== 'undefined' && process.env
      ? process.env.CONTACT_EMAIL
      : undefined;
  return (fromImportMeta || fromProcess || '').trim();
}

function pickThumbnail(raw: Record<string, any>): { thumbnail: string; icon: string } {
  const images = raw.images || raw.thumbnails || {};
  const cover =
    images.cover ||
    images.thumbnail ||
    (Array.isArray(images.thumbnails) ? images.thumbnails[0] : '') ||
    (Array.isArray(images.screenshots) ? images.screenshots[0] : '') ||
    raw.cover ||
    raw.thumbnail ||
    '';
  const icon = images.icon || raw.icon || cover || '';
  return {
    thumbnail: typeof cover === 'string' ? cover : '',
    icon: typeof icon === 'string' ? icon : '',
  };
}

function normalizeGame(raw: Record<string, any>, clid: string): GameItem | null {
  const title = typeof raw.title === 'string' ? raw.title.trim() : typeof raw.name === 'string' ? raw.name.trim() : '';
  const rawUrl = typeof raw.gameURL === 'string' ? raw.gameURL.trim() : typeof raw.url === 'string' ? raw.url.trim() : '';
  if (!title || !rawUrl) return null;

  let gameURL = rawUrl;
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.searchParams.has('clid') && clid) {
      parsed.searchParams.set('clid', clid);
    }
    gameURL = parsed.toString();
  } catch {
    // Keep original URL if not parseable as absolute URL
  }

  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : slugify(title);
  const slug = typeof raw.slug === 'string' && raw.slug.trim() ? slugify(raw.slug) : slugify(id);
  const { thumbnail, icon } = pickThumbnail(raw);

  const rawCategories = Array.isArray(raw.categories) ? raw.categories : [];
  const categories = rawCategories
    .filter((c: unknown): c is string => typeof c === 'string' && c.trim().length > 0)
    .map((c: string) => c.trim().toLowerCase());

  let controlsText: string | undefined;
  let controls: PlaygamaControls | undefined;

  if (typeof raw.howToPlayText === 'string' && raw.howToPlayText.trim()) {
    controlsText = raw.howToPlayText.trim();
  } else if (typeof raw.controls === 'string' && raw.controls.trim()) {
    controlsText = raw.controls.trim();
  }

  if (raw.controls && typeof raw.controls === 'object' && !Array.isArray(raw.controls)) {
    const desktop = Array.isArray(raw.controls.desktop)
      ? raw.controls.desktop.filter((x: unknown): x is string => typeof x === 'string')
      : undefined;
    const mobile = Array.isArray(raw.controls.mobile)
      ? raw.controls.mobile.filter((x: unknown): x is string => typeof x === 'string')
      : undefined;
    if ((desktop && desktop.length > 0) || (mobile && mobile.length > 0)) {
      controls = { desktop, mobile };
    }
  }

  const rawPlayCount =
    typeof raw.playCount === 'number'
      ? raw.playCount
      : typeof raw.plays === 'number'
        ? raw.plays
        : typeof raw.playsCount === 'number'
          ? raw.playsCount
          : undefined;
  const playCount = typeof rawPlayCount === 'number' && rawPlayCount > 0 ? rawPlayCount : undefined;

  return {
    id,
    slug,
    title,
    description: typeof raw.description === 'string' ? raw.description.trim() : '',
    gameURL,
    thumbnail,
    icon,
    categories,
    orientation: typeof raw.orientation === 'string' ? raw.orientation : undefined,
    playCount,
    controlsText,
    controls,
  };
}

let cachedCatalogPromise: Promise<CatalogResult> | null = null;

export async function getGamesCatalog(): Promise<CatalogResult> {
  if (cachedCatalogPromise) {
    return cachedCatalogPromise;
  }

  cachedCatalogPromise = fetchCatalogInternal();
  return cachedCatalogPromise;
}

async function fetchCatalogInternal(): Promise<CatalogResult> {
  const clid = getClid();

  if (!clid) {
    return {
      games: [],
      categories: [],
      status: 'missing_clid',
      message:
        'Playgama Partner ID (PLAYGAMA_CLID) is not configured. Set PLAYGAMA_CLID in your environment variables to load real games from Playgama.',
    };
  }

  try {
    const allGames: GameItem[] = [];
    const seenSlugs = new Set<string>();
    const pageSize = 100;
    const maxPages = 5;

    for (let page = 1; page <= maxPages; page++) {
      const url = new URL(PLAYGAMA_EXPORT_ENDPOINT);
      url.searchParams.set('page', String(page));
      url.searchParams.set('pageSize', String(pageSize));
      url.searchParams.set('clid', clid);

      const response = await fetch(url.toString(), {
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        if (allGames.length > 0) break;
        return {
          games: [],
          categories: [],
          status: 'api_error',
          message: `Playgama API returned HTTP ${response.status} (${response.statusText || 'Error'}).`,
        };
      }

      const data = await response.json();
      const rawList: any[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.games)
          ? data.games
          : Array.isArray(data?.data)
            ? data.data
            : [];

      if (rawList.length === 0) break;

      for (const raw of rawList) {
        if (!raw || typeof raw !== 'object') continue;
        const normalized = normalizeGame(raw, clid);
        if (!normalized) continue;
        if (seenSlugs.has(normalized.slug)) continue;
        seenSlugs.add(normalized.slug);
        allGames.push(normalized);
      }

      if (rawList.length < pageSize) break;
    }

    const categorySet = new Set<string>();
    for (const game of allGames) {
      for (const cat of game.categories) {
        categorySet.add(cat);
      }
    }

    if (allGames.length === 0) {
      return {
        games: [],
        categories: [],
        status: 'empty',
        message: 'Playgama API returned 0 games for this CLID.',
      };
    }

    return {
      games: allGames,
      categories: Array.from(categorySet).sort(),
      status: 'ok',
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Unknown network error';
    return {
      games: [],
      categories: [],
      status: 'api_error',
      message: `Failed to fetch games from Playgama API: ${detail}`,
    };
  }
}
