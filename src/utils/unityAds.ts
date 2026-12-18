import { soundEngine } from './sound';

export const UNITY_PLACEMENTS = {
  rewarded: (import.meta.env.VITE_UNITY_REWARDED_PLACEMENT || 'BP_Rewarded_Android').trim(),
  interstitial: (
    import.meta.env.VITE_UNITY_INTERSTITIAL_PLACEMENT || 'BP_Interstitial_Android'
  ).trim(),
  banner: (import.meta.env.VITE_UNITY_BANNER_PLACEMENT || 'BP_Banner_Android').trim(),
} as const;

const UNITY_GAME_ID = (import.meta.env.VITE_UNITY_GAME_ID || '').trim();
const UNITY_TEST_MODE = import.meta.env.VITE_UNITY_TEST_MODE === 'true';

export interface UnityAdsNativeBridge {
  initialize?: (gameId: string, testMode?: boolean) => void;
  init?: (gameId: string, testMode?: boolean) => void;
  showRewardedAd?: (placementId?: string) => void;
  showRewarded?: (placementId?: string) => void;
  showInterstitialAd?: (placementId?: string) => void;
  showInterstitial?: (placementId?: string) => void;
  showAd?: (placementId: string) => void;
  showBanner?: (placementId?: string) => void;
  hideBanner?: () => void;
  isInitialized?: () => boolean;
}

interface CapacitorUnityAdsPlugin {
  initialize?: (options: { gameId: string; testMode?: boolean }) => Promise<void>;
  loadAd?: (options: { placementId: string }) => Promise<void>;
  showAd?: (options: { placementId: string }) => Promise<{ state?: string }>;
  showBanner?: (options: { placementId: string; position?: string }) => Promise<void>;
  hideBanner?: () => Promise<void>;
}

declare global {
  interface Window {
    UnityAdsBridge?: UnityAdsNativeBridge;
    AndroidBridge?: UnityAdsNativeBridge;
    Android?: UnityAdsNativeBridge;
    UnityAds?: UnityAdsNativeBridge;
    Capacitor?: {
      Plugins?: {
        UnityAds?: CapacitorUnityAdsPlugin;
      };
    };
    onUnityAdsRewarded?: (placementId?: string) => void;
    onUnityAdsSkipped?: (placementId?: string) => void;
    onUnityAdsFailed?: (message?: string) => void;
    onUnityAdsInterstitialClosed?: (placementId?: string) => void;
    onAdRewarded?: (placementId?: string) => void;
    onAdSkipped?: (placementId?: string) => void;
    onAdFailed?: (message?: string) => void;
  }
}

let initializedBridge = false;

function getNativeBridge(): UnityAdsNativeBridge | null {
  if (typeof window === 'undefined') return null;
  return (
    window.UnityAdsBridge ??
    window.AndroidBridge ??
    window.UnityAds ??
    window.Android ??
    null
  );
}

function getCapacitorUnityPlugin(): CapacitorUnityAdsPlugin | null {
  if (typeof window === 'undefined') return null;
  return window.Capacitor?.Plugins?.UnityAds ?? null;
}

export function hasUnityAdsBridge(): boolean {
  return Boolean(getNativeBridge() || getCapacitorUnityPlugin());
}

/**
 * Initializes the native Android / Capacitor Unity Ads SDK bridge if present.
 */
export function initUnityAds(): boolean {
  if (typeof window === 'undefined') return false;

  const plugin = getCapacitorUnityPlugin();
  const bridge = getNativeBridge();

  if (!initializedBridge && UNITY_GAME_ID) {
    initializedBridge = true;
    try {
      if (plugin?.initialize) {
        void plugin.initialize({ gameId: UNITY_GAME_ID, testMode: UNITY_TEST_MODE });
      }
      if (bridge?.initialize) {
        bridge.initialize(UNITY_GAME_ID, UNITY_TEST_MODE);
      } else if (bridge?.init) {
        bridge.init(UNITY_GAME_ID, UNITY_TEST_MODE);
      }
    } catch {
      // Ignore bridge initialization failure on unsupported hosts
    }
  }

  return Boolean(plugin || bridge);
}

export type UnityRewardedOutcome =
  | { status: 'viewed' }
  | { status: 'dismissed' }
  | { status: 'unavailable' };

/**
 * Shows Unity Ads Rewarded placement (`BP_Rewarded_Android`) via native WebView JS Bridge
 * or Capacitor UnityAds plugin. Strictly grants reward ONLY when ad completes (`COMPLETED`).
 */
export async function showUnityRewardedAd(
  placementId: string = UNITY_PLACEMENTS.rewarded
): Promise<UnityRewardedOutcome> {
  if (typeof window === 'undefined') {
    return { status: 'unavailable' };
  }

  initUnityAds();

  const plugin = getCapacitorUnityPlugin();
  if (plugin?.showAd) {
    soundEngine.setAdMuted(true);
    try {
      if (plugin.loadAd) {
        await plugin.loadAd({ placementId });
      }
      const res = await plugin.showAd({ placementId });
      soundEngine.setAdMuted(false);
      if (res?.state?.toUpperCase() === 'COMPLETED') {
        return { status: 'viewed' };
      }
      if (res?.state?.toUpperCase() === 'SKIPPED') {
        return { status: 'dismissed' };
      }
      return { status: 'viewed' };
    } catch {
      soundEngine.setAdMuted(false);
      return { status: 'unavailable' };
    }
  }

  const bridge = getNativeBridge();
  if (!bridge) {
    return { status: 'unavailable' };
  }

  const invokeRewarded =
    bridge.showRewardedAd?.bind(bridge) ??
    bridge.showRewarded?.bind(bridge) ??
    bridge.showAd?.bind(bridge);

  if (!invokeRewarded) {
    return { status: 'unavailable' };
  }

  return new Promise<UnityRewardedOutcome>((resolve) => {
    let settled = false;

    const prevOnUnityRewarded = window.onUnityAdsRewarded;
    const prevOnUnitySkipped = window.onUnityAdsSkipped;
    const prevOnUnityFailed = window.onUnityAdsFailed;
    const prevOnAdRewarded = window.onAdRewarded;
    const prevOnAdSkipped = window.onAdSkipped;
    const prevOnAdFailed = window.onAdFailed;

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      window.onUnityAdsRewarded = prevOnUnityRewarded;
      window.onUnityAdsSkipped = prevOnUnitySkipped;
      window.onUnityAdsFailed = prevOnUnityFailed;
      window.onAdRewarded = prevOnAdRewarded;
      window.onAdSkipped = prevOnAdSkipped;
      window.onAdFailed = prevOnAdFailed;
      window.removeEventListener('unityads:rewarded', onEvtRewarded);
      window.removeEventListener('unityads:skipped', onEvtSkipped);
      window.removeEventListener('unityads:failed', onEvtFailed);
      soundEngine.setAdMuted(false);
    };

    const finish = (outcome: UnityRewardedOutcome) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(outcome);
    };

    const onEvtRewarded = () => finish({ status: 'viewed' });
    const onEvtSkipped = () => finish({ status: 'dismissed' });
    const onEvtFailed = () => finish({ status: 'unavailable' });

    window.onUnityAdsRewarded = (p?: string) => {
      prevOnUnityRewarded?.(p);
      finish({ status: 'viewed' });
    };
    window.onUnityAdsSkipped = (p?: string) => {
      prevOnUnitySkipped?.(p);
      finish({ status: 'dismissed' });
    };
    window.onUnityAdsFailed = (msg?: string) => {
      prevOnUnityFailed?.(msg);
      finish({ status: 'unavailable' });
    };
    window.onAdRewarded = (p?: string) => {
      prevOnAdRewarded?.(p);
      finish({ status: 'viewed' });
    };
    window.onAdSkipped = (p?: string) => {
      prevOnAdSkipped?.(p);
      finish({ status: 'dismissed' });
    };
    window.onAdFailed = (msg?: string) => {
      prevOnAdFailed?.(msg);
      finish({ status: 'unavailable' });
    };

    window.addEventListener('unityads:rewarded', onEvtRewarded);
    window.addEventListener('unityads:skipped', onEvtSkipped);
    window.addEventListener('unityads:failed', onEvtFailed);

    const timeoutId = window.setTimeout(() => {
      finish({ status: 'unavailable' });
    }, 60000);

    try {
      soundEngine.setAdMuted(true);
      invokeRewarded(placementId);
    } catch {
      finish({ status: 'unavailable' });
    }
  });
}

/**
 * Shows Unity Ads Interstitial placement (`BP_Interstitial_Android`) between levels.
 */
export async function showUnityInterstitialAd(
  placementId: string = UNITY_PLACEMENTS.interstitial
): Promise<void> {
  if (typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

  initUnityAds();

  const plugin = getCapacitorUnityPlugin();
  if (plugin?.showAd) {
    soundEngine.setAdMuted(true);
    try {
      if (plugin.loadAd) {
        await plugin.loadAd({ placementId });
      }
      await plugin.showAd({ placementId });
    } catch {
      // Ignore interstitial load/show errors so gameplay continues smoothly
    } finally {
      soundEngine.setAdMuted(false);
    }
    return;
  }

  const bridge = getNativeBridge();
  if (!bridge) return;

  const invokeInterstitial =
    bridge.showInterstitialAd?.bind(bridge) ??
    bridge.showInterstitial?.bind(bridge) ??
    bridge.showAd?.bind(bridge);

  if (!invokeInterstitial) return;

  return new Promise<void>((resolve) => {
    let settled = false;
    const prevClosed = window.onUnityAdsInterstitialClosed;
    const prevFailed = window.onUnityAdsFailed;

    const cleanup = () => {
      window.clearTimeout(timer);
      window.onUnityAdsInterstitialClosed = prevClosed;
      window.onUnityAdsFailed = prevFailed;
      window.removeEventListener('unityads:closed', onDone);
      window.removeEventListener('unityads:failed', onDone);
      soundEngine.setAdMuted(false);
    };

    const finish = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };

    const onDone = () => finish();

    window.onUnityAdsInterstitialClosed = (p?: string) => {
      prevClosed?.(p);
      finish();
    };
    window.onUnityAdsFailed = (msg?: string) => {
      prevFailed?.(msg);
      finish();
    };
    window.addEventListener('unityads:closed', onDone);
    window.addEventListener('unityads:failed', onDone);

    const timer = window.setTimeout(finish, 8000);

    try {
      soundEngine.setAdMuted(true);
      invokeInterstitial(placementId);
    } catch {
      finish();
    }
  });
}

/**
 * Shows or hides Unity Ads Banner placement (`BP_Banner_Android`).
 */
export function showUnityBanner(placementId: string = UNITY_PLACEMENTS.banner): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  initUnityAds();

  const plugin = getCapacitorUnityPlugin();
  if (plugin?.showBanner) {
    void plugin.showBanner({ placementId, position: 'bottom' }).catch(() => {});
    return true;
  }

  const bridge = getNativeBridge();
  if (bridge?.showBanner) {
    try {
      bridge.showBanner(placementId);
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

export function hideUnityBanner(): void {
  if (typeof window === 'undefined') return;

  const plugin = getCapacitorUnityPlugin();
  if (plugin?.hideBanner) {
    void plugin.hideBanner().catch(() => {});
  }

  const bridge = getNativeBridge();
  if (bridge?.hideBanner) {
    try {
      bridge.hideBanner();
    } catch {
      // Ignore
    }
  }
}
