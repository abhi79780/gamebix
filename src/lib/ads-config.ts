export type AdProviderName = 'adsense' | 'none';

export interface AdsRuntimeConfig {
  enabled: boolean;
  provider: AdProviderName;
  adsenseClient: string;
  interstitialCooldownMs: number;
  slots: {
    home: string;
    gameTop: string;
    gameBottom: string;
    gameSidebar: string;
    interstitial: string;
  };
}

function readEnv(key: string): string {
  const fromImportMeta =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env[key] as string | undefined)
      : undefined;
  const fromProcess =
    typeof process !== 'undefined' && process.env ? process.env[key] : undefined;
  return (fromImportMeta || fromProcess || '').trim();
}

export function getAdsConfig(): AdsRuntimeConfig {
  const enabledRaw = readEnv('NEXT_PUBLIC_ADS_ENABLED').toLowerCase();
  const adsenseClient = readEnv('NEXT_PUBLIC_ADSENSE_CLIENT');

  const slots = {
    home: readEnv('NEXT_PUBLIC_AD_SLOT_HOME'),
    gameTop: readEnv('NEXT_PUBLIC_AD_SLOT_GAME_TOP'),
    gameBottom: readEnv('NEXT_PUBLIC_AD_SLOT_GAME_BOTTOM'),
    gameSidebar: readEnv('NEXT_PUBLIC_AD_SLOT_GAME_SIDEBAR'),
    interstitial: readEnv('NEXT_PUBLIC_AD_SLOT_INTERSTITIAL'),
  };

  const hasValidClient = /^ca-pub-\d{10,}$/.test(adsenseClient);
  const enabled = enabledRaw === 'true' && hasValidClient;

  return {
    enabled,
    provider: enabled ? 'adsense' : 'none',
    adsenseClient,
    interstitialCooldownMs: 5 * 60 * 1000, // 5 minutes per session
    slots,
  };
}
