export interface SocialLink {
  id: 'youtube' | 'discord' | 'x' | 'instagram';
  label: string;
  url: string;
}

/**
 * Configure your social media URLs here.
 * Leave `url` empty ('') if you haven't set up that channel yet.
 */
export const SOCIAL_LINKS: SocialLink[] = [
  { id: 'youtube', label: 'YouTube', url: '' },
  { id: 'discord', label: 'Discord', url: '' },
  { id: 'x', label: 'X (Twitter)', url: '' },
  { id: 'instagram', label: 'Instagram', url: '' },
];

export const SITE_CONFIG = {
  name: 'Gamebix',
  url: 'https://www.gamebix.website',
  contactEmail: 'gamebixofficial@gmail.com',
  description:
    'Play free online games anytime, anywhere. No download, no signup — just play!',
};
