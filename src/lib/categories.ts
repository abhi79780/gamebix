export interface HomeCategoryTile {
  slug: string;
  label: string;
  href: string;
  iconBg: string;
  icon:
    | 'action'
    | 'arcade'
    | 'puzzle'
    | 'sports'
    | 'racing'
    | 'strategy'
    | 'simulation'
    | 'skill'
    | 'multiplayer'
    | 'more';
}

export const HOME_CATEGORY_TILES: HomeCategoryTile[] = [
  { slug: 'action', label: 'Action', href: '/category/action', iconBg: 'bg-[#7c3aed]', icon: 'action' },
  { slug: 'arcade', label: 'Arcade', href: '/category/arcade', iconBg: 'bg-[#9333ea]', icon: 'arcade' },
  { slug: 'puzzle', label: 'Puzzle', href: '/category/puzzle', iconBg: 'bg-[#6d28d9]', icon: 'puzzle' },
  { slug: 'sports', label: 'Sports', href: '/category/sports', iconBg: 'bg-[#7e22ce]', icon: 'sports' },
  { slug: 'racing', label: 'Racing', href: '/category/racing', iconBg: 'bg-[#a21caf]', icon: 'racing' },
  { slug: 'strategy', label: 'Strategy', href: '/category/strategy', iconBg: 'bg-[#7c3aed]', icon: 'strategy' },
  { slug: 'simulator', label: 'Simulation', href: '/category/simulator', iconBg: 'bg-[#9333ea]', icon: 'simulation' },
  { slug: 'hypercasual', label: 'Skill', href: '/category/hypercasual', iconBg: 'bg-[#be185d]', icon: 'skill' },
  { slug: '2_player', label: 'Multiplayer', href: '/category/2_player', iconBg: 'bg-[#7e22ce]', icon: 'multiplayer' },
  { slug: 'more', label: 'More', href: '/categories', iconBg: 'bg-[#581c87]', icon: 'more' },
];

export const CATEGORY_LABELS: Record<string, string> = {
  trending_now: 'Trending Now',
  new: 'New Games',
  recommended: 'Recommended',
  action: 'Action',
  adventure: 'Adventure',
  arcade: 'Arcade',
  puzzle: 'Puzzle',
  racing: 'Racing',
  sports: 'Sports',
  strategy: 'Strategy',
  simulator: 'Simulation',
  hypercasual: 'Skill',
  kids: 'Kids',
  educational: 'Educational',
  cards: 'Cards',
  tabletop: 'Tabletop',
  girls: 'Girls',
  boys: 'Boys',
  quiz: 'Quiz',
  midcore: 'Midcore',
  io: '.io Games',
  '2_player': 'Multiplayer',
  match3: 'Match 3',
  casino: 'Casino',
  role: 'RPG',
  economic: 'Economic',
  balloons: 'Balloons',
  imitations: 'Imitations',
  horrors: 'Horror',
  tests: 'Tests',
};

export function formatCategoryName(slug: string): string {
  if (CATEGORY_LABELS[slug]) return CATEGORY_LABELS[slug];
  return slug
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
