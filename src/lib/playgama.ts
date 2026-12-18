import fs from 'node:fs';
import path from 'node:path';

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
  mobileReady?: string[];
  supportedLanguages?: string[];
  controlsText?: string;
  controls?: PlaygamaControls;
  allow?: string;
}

export type CatalogStatus = 'ok' | 'missing_clid' | 'api_error' | 'empty';

export interface CatalogResult {
  games: GameItem[];
  categories: string[];
  status: CatalogStatus;
  message?: string;
}

const PLAYGAMA_EXPORT_ENDPOINT = 'https://playgama.com/api/v1/games/export-list';
const DEFAULT_IFRAME_ALLOW =
  'fullscreen; accelerometer; camera; clipboard-read; clipboard-write; screen-wake-lock; speaker-selection; web-share; geolocation; gyroscope; microphone; xr-spatial-tracking; autoplay; encrypted-media; picture-in-picture; payment; publickey-credentials-get; publickey-credentials-create; storage-access; attribution-reporting; browsing-topics';

export function formatPlayCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, '')}M Plays`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(0)}K Plays`;
  }
  return `${count} Plays`;
}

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
  return (fromImportMeta || fromProcess || 'gamebixofficial@gmail.com').trim();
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
  return (fromImportMeta || fromProcess || 'gamebixofficial@gmail.com').trim();
}

function pickThumbnail(raw: Record<string, any>): { thumbnail: string; icon: string } {
  // Handle Playgama JSON export where images is an array: [big_preview, icon, ...]
  if (Array.isArray(raw.images)) {
    const valid = raw.images.filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0);
    return {
      thumbnail: valid[0] || '',
      icon: valid[1] || valid[0] || '',
    };
  }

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

function extractAllowAttr(embedHtml: unknown): string {
  if (typeof embedHtml !== 'string') return DEFAULT_IFRAME_ALLOW;
  const match = embedHtml.match(/allow=['"]([^'"]+)['"]/i);
  return match && match[1] ? match[1] : DEFAULT_IFRAME_ALLOW;
}

function normalizeGame(raw: Record<string, any>, clid: string): GameItem | null {
  const title =
    typeof raw.title === 'string'
      ? raw.title.trim()
      : typeof raw.name === 'string'
        ? raw.name.trim()
        : '';
  const rawUrl =
    typeof raw.gameURL === 'string'
      ? raw.gameURL.trim()
      : typeof raw.url === 'string'
        ? raw.url.trim()
        : '';
  if (!title || !rawUrl) return null;

  let gameURL = rawUrl;
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.searchParams.has('clid') && clid) {
      parsed.searchParams.set('clid', clid);
    }
    gameURL = parsed.toString();
  } catch {
    // Keep original URL if not parseable
  }

  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : slugify(title);
  const slug =
    typeof raw.slug === 'string' && raw.slug.trim() ? slugify(raw.slug) : slugify(id || title);
  const { thumbnail, icon } = pickThumbnail(raw);

  // Support both `genres` (downloaded JSON) and `categories` (API)
  const rawCategories = Array.isArray(raw.genres)
    ? raw.genres
    : Array.isArray(raw.categories)
      ? raw.categories
      : [];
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

  let orientation: string | undefined;
  if (typeof raw.orientation === 'string') {
    orientation = raw.orientation;
  } else if (raw.screenOrientation && typeof raw.screenOrientation === 'object') {
    if (raw.screenOrientation.horizontal && !raw.screenOrientation.vertical) {
      orientation = 'landscape';
    } else if (raw.screenOrientation.vertical && !raw.screenOrientation.horizontal) {
      orientation = 'portrait';
    }
  }

  const mobileReady = Array.isArray(raw.mobileReady)
    ? raw.mobileReady.filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0)
    : undefined;
  const supportedLanguages = Array.isArray(raw.supportedLanguages)
    ? raw.supportedLanguages.filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0)
    : undefined;

  return {
    id,
    slug,
    title,
    description: typeof raw.description === 'string' ? raw.description.trim() : '',
    gameURL,
    thumbnail,
    icon,
    categories,
    orientation,
    playCount,
    mobileReady,
    supportedLanguages,
    controlsText,
    controls,
    allow: extractAllowAttr(raw.embed),
  };
}

function extractRawGamesArray(data: any): any[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.segments)) {
    const hits: any[] = [];
    for (const seg of data.segments) {
      if (Array.isArray(seg?.hits)) {
        hits.push(...seg.hits);
      }
    }
    if (hits.length > 0) return hits;
  }
  if (Array.isArray(data?.games)) return data.games;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function buildCatalogResult(rawList: any[], clid: string): CatalogResult {
  const allGames: GameItem[] = [];
  const seenSlugs = new Set<string>();
  const categoryCounts = new Map<string, number>();

  for (const raw of rawList) {
    if (!raw || typeof raw !== 'object') continue;
    const normalized = normalizeGame(raw, clid);
    if (!normalized) continue;
    if (seenSlugs.has(normalized.slug)) continue;
    seenSlugs.add(normalized.slug);
    allGames.push(normalized);

    for (const cat of normalized.categories) {
      categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
    }
  }

  if (allGames.length === 0) {
    return {
      games: [],
      categories: [],
      status: 'empty',
      message: 'No valid playable games were found in the Playgama catalog.',
    };
  }

  // Sort categories by frequency descending so top genres appear first
  const categories = Array.from(categoryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([cat]) => cat);

  return {
    games: allGames,
    categories,
    status: 'ok',
  };
}

let cachedCatalogPromise: Promise<CatalogResult> | null = null;

export async function getGamesCatalog(): Promise<CatalogResult> {
  if (cachedCatalogPromise) {
    return cachedCatalogPromise;
  }

  cachedCatalogPromise = loadCatalogInternal();
  return cachedCatalogPromise;
}

async function loadCatalogInternal(): Promise<CatalogResult> {
  const clid = getClid();

  // 1. Prefer local downloaded catalog at public/data/playgama-games.json
  const localJsonPath = path.join(process.cwd(), 'public', 'data', 'playgama-games.json');
  if (fs.existsSync(localJsonPath)) {
    try {
      const content = fs.readFileSync(localJsonPath, 'utf-8');
      const parsed = JSON.parse(content);
      const rawList = extractRawGamesArray(parsed);
      return buildCatalogResult(rawList, clid);
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Invalid JSON';
      return {
        games: [],
        categories: [],
        status: 'api_error',
        message: `Failed to parse public/data/playgama-games.json: ${detail}`,
      };
    }
  }

  // 2. Fallback to Playgama Export API if PLAYGAMA_CLID is configured
  if (!clid) {
    return {
      games: [],
      categories: [],
      status: 'missing_clid',
      message:
        'Playgama Partner ID (PLAYGAMA_CLID) is not configured and public/data/playgama-games.json was not found.',
    };
  }

  try {
    const allRaw: any[] = [];
    const pageSize = 100;
    const maxPages = 5;

    for (let page = 1; page <= maxPages; page++) {
      const url = new URL(PLAYGAMA_EXPORT_ENDPOINT);
      url.searchParams.set('page', String(page));
      url.searchParams.set('pageSize', String(pageSize));
      url.searchParams.set('clid', clid);

      const response = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        if (allRaw.length > 0) break;
        return {
          games: [],
          categories: [],
          status: 'api_error',
          message: `Playgama API returned HTTP ${response.status} (${response.statusText || 'Error'}).`,
        };
      }

      const data = await response.json();
      const rawList = extractRawGamesArray(data);
      if (rawList.length === 0) break;
      allRaw.push(...rawList);
      if (rawList.length < pageSize) break;
    }

    return buildCatalogResult(allRaw, clid);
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
