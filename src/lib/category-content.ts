export interface CategoryFaq {
  question: string;
  answer: string;
}

export interface CategoryEditorial {
  intro: string;
  faqs: CategoryFaq[];
  relatedLinks: { label: string; href: string }[];
}

export const CATEGORY_EDITORIAL: Record<string, CategoryEditorial> = {
  action: {
    intro:
      'Action browser games focus on fast reflexes, timing, and real-time movement directly in your web browser. On Gamebix, this collection spans 3D arena shooters, side-scrolling platformers, ragdoll physics brawlers, and survival challenges—all playable without installing launchers or plugins. Whether you prefer keyboard-and-mouse precision on desktop or responsive touch controls on mobile, you can jump into a session in seconds. Use Fullscreen mode on action titles to prevent accidental page scrolling when using Arrow Keys or Spacebar, and save your favourites locally so you can return to them anytime.',
    faqs: [
      {
        question: 'What controls do most browser action games use?',
        answer:
          'On desktop, most action games use WASD or Arrow Keys for movement and Space or mouse clicks for attacks and jumps. On phones and tablets, touch-ready titles provide on-screen joysticks and tap buttons.',
      },
      {
        question: 'How can I reduce lag in 3D action games?',
        answer:
          'Enable Hardware Acceleration in your browser settings, close unused heavy tabs, and switch to Fullscreen mode. See our Browser Performance Tips for more details.',
      },
      {
        question: 'Do I need to download anything to play?',
        answer:
          'No. Every action game on Gamebix runs directly in modern browsers using HTML5 and WebGL.',
      },
    ],
    relatedLinks: [
      { label: 'Desktop & Mobile Controls Guide', href: '/blog/browser-controls-and-fullscreen-guide' },
      { label: '3D Action & Adventure Collection', href: '/collections' },
      { label: 'Browser Performance Tips', href: '/blog/browser-performance-and-mobile-tips' },
    ],
  },
  puzzle: {
    intro:
      'Puzzle browser games reward pattern recognition, spatial reasoning, and steady planning at your own pace. From cozy merge-and-bake adventures and block-fitting challenges to nonograms, match-3 boards, and logic grids, these games are ideal for both quick breaks and longer sessions. Most puzzle titles work effortlessly with a mouse or touchscreen, making them equally comfortable on a laptop, tablet, or phone. Many games also remember your stage progress inside your browser session, so you can focus on solving each board without timers or pressure.',
    faqs: [
      {
        question: 'Are puzzle games good for mobile and tablet play?',
        answer:
          'Yes. Puzzle and merge games are among the most touch-friendly genres, relying on simple taps, swipes, and drag-and-drop gestures.',
      },
      {
        question: 'Do puzzle games require fast reflexes?',
        answer:
          'Most puzzle games on Gamebix are turn-based or untimed, letting you think through each move carefully.',
      },
      {
        question: 'How do I save my favourite puzzle games?',
        answer:
          'Click the heart icon on any game card or game page to bookmark it to your Favourites list in your browser—no account needed.',
      },
    ],
    relatedLinks: [
      { label: 'Cozy Merge & Puzzle Collection', href: '/collections' },
      { label: 'How Gamebix Evaluates Games', href: '/blog/how-gamebix-evaluates-browser-games' },
      { label: 'Game Guides', href: '/blog/game-guides' },
    ],
  },
  racing: {
    intro:
      'Racing browser games bring high-speed tracks, stunt ramps, traffic dodging, and 3D driving simulators straight to your browser window. You can test your cornering with realistic car physics, race through city streets, or tackle off-road obstacle courses without waiting on large downloads. Desktop players typically steer with Arrow Keys or WASD, while mobile players can use on-screen steering buttons. For the smoothest frame rates in 3D racing titles, we recommend playing in Landscape orientation and enabling browser Hardware Acceleration.',
    faqs: [
      {
        question: 'Should I play racing games in Landscape or Portrait?',
        answer:
          'Most 3D racing and driving games are built for Landscape (horizontal) screens. Rotating your phone horizontally gives you wider track visibility and easier steering.',
      },
      {
        question: 'What keys control browser racing games on PC?',
        answer:
          'Almost all browser racing games support both Arrow Keys and WASD for steering, acceleration, and braking, plus Spacebar for handbrake or nitro.',
      },
      {
        question: 'Can I play racing games with a friend?',
        answer:
          'Yes—check our Two-Player and Multiplayer categories for split-screen and online racing challenges.',
      },
    ],
    relatedLinks: [
      { label: 'Browser Performance & Battery Tips', href: '/blog/browser-performance-and-mobile-tips' },
      { label: 'Racing & Driving Collection', href: '/collections' },
      { label: 'Multiplayer Games', href: '/category/multiplayer' },
    ],
  },
  multiplayer: {
    intro:
      'Multiplayer browser games let you compete or cooperate with other players directly in your browser—no lobbies to install or launchers to update. This category covers real-time .io arenas, team shooters, competitive racing, and casual party challenges. Because multiplayer sessions run live over your internet connection, a stable Wi-Fi or wired connection helps keep movement and hit detection responsive. Check each game page for supported devices and controls before jumping in, and use Fullscreen mode to stay focused during competitive matches.',
    faqs: [
      {
        question: 'Do I need an account to play multiplayer games on Gamebix?',
        answer:
          'Gamebix itself does not require an account. Some individual multiplayer games may let you enter a temporary nickname before joining a match.',
      },
      {
        question: 'What is the difference between Multiplayer and Two-Player?',
        answer:
          'Multiplayer games typically connect you with other players online, while Two-Player games often support local shared-keyboard play on the same device.',
      },
      {
        question: 'Can mobile and desktop users play together?',
        answer:
          'Many HTML5 multiplayer games support cross-device play in the browser; check the Supported Devices section on each game page.',
      },
    ],
    relatedLinks: [
      { label: 'Two-Player Games', href: '/category/two-player' },
      { label: 'Multiplayer Browser Collection', href: '/collections' },
      { label: 'Gaming Tips', href: '/blog/gaming-tips' },
    ],
  },
  arcade: {
    intro:
      'Arcade browser games are built for instant, pick-up-and-play fun with clear rules and fast restarts. Inspired by classic coin-op cabinets, modern HTML5 arcade titles include endless runners, brick breakers, skill-timing challenges, and high-score chasers that fit easily into a five-minute break. Controls are intentionally straightforward—often just a single mouse click, tap, or spacebar press—so anyone can start playing immediately without reading a long manual.',
    faqs: [
      {
        question: 'Are arcade games good for short breaks?',
        answer:
          'Yes. Arcade games are designed around quick rounds and instant restarts, making them ideal for short sessions.',
      },
      {
        question: 'Do arcade games work on phones?',
        answer:
          'Most arcade titles on Gamebix support mobile touchscreens as well as desktop mouse and keyboard.',
      },
      {
        question: 'How do I find specific arcade subgenres?',
        answer:
          'Use the header search bar to filter by keywords like runner, brick, or skill, or browse our Curated Collections.',
      },
    ],
    relatedLinks: [
      { label: 'Quick Arcade Sessions Collection', href: '/collections' },
      { label: 'Desktop & Mobile Controls Guide', href: '/blog/browser-controls-and-fullscreen-guide' },
      { label: 'All Game Categories', href: '/categories' },
    ],
  },
};
