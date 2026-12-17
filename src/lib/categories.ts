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
  { slug: 'simulation', label: 'Simulation', href: '/category/simulation', iconBg: 'bg-[#9333ea]', icon: 'simulation' },
  { slug: 'skill', label: 'Skill', href: '/category/skill', iconBg: 'bg-[#be185d]', icon: 'skill' },
  { slug: 'multiplayer', label: 'Multiplayer', href: '/category/multiplayer', iconBg: 'bg-[#7e22ce]', icon: 'multiplayer' },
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
  simulation: 'Simulation',
  simulator: 'Simulation',
  skill: 'Skill',
  multiplayer: 'Multiplayer',
  '2_player': '2 Player',
  '3d': '3D Games',
  mobile: 'Mobile',
  matching: 'Matching',
  logic: 'Logic',
  brain: 'Brain',
  shooting: 'Shooting',
  obby: 'Obby',
  management: 'Management',
  idle: 'Idle',
  cozy: 'Cozy',
  driving: 'Driving',
  car: 'Car',
  physics: 'Physics',
  merge: 'Merge',
  survival: 'Survival',
  animals: 'Animals',
  funny: 'Funny',
  tycoon: 'Tycoon',
  platform: 'Platform',
  running: 'Running',
  girls: 'Girls',
  kids: 'Kids',
  educational: 'Educational',
  cards: 'Cards',
  tabletop: 'Tabletop',
  boys: 'Boys',
  quiz: 'Quiz',
  io: '.io Games',
  horrors: 'Horror',
  horror: 'Horror',
};

export function formatCategoryName(slug: string): string {
  if (CATEGORY_LABELS[slug]) return CATEGORY_LABELS[slug];
  return slug
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
