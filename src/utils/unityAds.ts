import { soundEngine } from './sound';

export const UNITY_PLACEMENTS = {
  rewarded: (import.meta.env.VITE_UNITY_REWARDED_PLACEMENT || 'BP_Rewarded_Android').trim(),
  interstitial: (
    import.meta.env.VITE_UNITY_INTERSTITIAL_PLACEMENT || 'BP_Interstitial_Android'
  ).trim(),
  banner: (import.meta.env.VITE_UNITY_BANNER_PLACEMENT || 'BP_Banner_Android').trim(),
} as const;

const UNITY_GAME_ID = (import.meta.env.VITE_UNITY_GAME_ID || '800541140').trim();
const UNITY_TEST_MODE = import.meta.env.VITE_UNITY_TEST_MODE === 'true';

export interface UnityAdsNativeBridge {
  initialize?: (gameId: string, testMode?: boolean) => void;
  init?: (gameId: string, testMode?: boolean) => void;
  showRewardedAd?: (placementId?: string) => void;
  showRewarded?: (placementId?: string) => void;
  ShowRewarded?: (placementId?: string) => void;
  loadAndShowRewarded?: (placementId?: string) => void;
  showInterstitialAd?: (placementId?: string) => void;
  showInterstitial?: (placementId?: string) => void;
  ShowInterstitial?: (placementId?: string) => void;
  showAd?: (placementId: string) => void;
  ShowAd?: (placementId: string) => void;
  showBanner?: (placementId?: string) => void;
  ShowBanner?: (placementId?: string) => void;
  loadBanner?: (placementId?: string) => void;
  hideBanner?: () => void;
  HideBanner?: () => void;
  isInitialized?: () => boolean;
  isNativeBannerManaged?: () => boolean;
  getAdsStatusJson?: () => string;
}

interface CapacitorUnityAdsPlugin {
  initialize?: (options: { gameId: string; testMode?: boolean }) => Promise<void>;
  loadAd?: (options: { placementId: string }) => Promise<void>;
  showAd?: (options: { placementId: string }) => Promise<{ state?: string }>;
  showBanner?: (options: { placementId: string; position?: string }) => Promise<void>;
  hideBanner?: () => Promise<void>;
}

interface CordovaUnityAdsPlugin {
  setUp?: (gameId: string, isTest?: boolean) => void;
  showRewardedVideoAd?: (placementId?: string) => void;
  showInterstitialAd?: (placementId?: string) => void;
  showBannerAd?: (placementId?: string) => void;
  hideBannerAd?: () => void;
}

declare global {
  interface Window {
    UnityAdsBridge?: UnityAdsNativeBridge;
    AndroidBridge?: UnityAdsNativeBridge;
    Android?: UnityAdsNativeBridge;
    UnityAds?: UnityAdsNativeBridge;
    JSInterface?: UnityAdsNativeBridge;
    WebViewBridge?: UnityAdsNativeBridge;
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
    AppInventor?: {
      setWebViewString: (value: string) => void;
    };
    Capacitor?: {
      Plugins?: {
        UnityAds?: CapacitorUnityAdsPlugin;
        UnityAdsPlugin?: CapacitorUnityAdsPlugin;
      };
    };
    cordova?: {
      plugins?: {
        unityads?: CordovaUnityAdsPlugin;
      };
    };
    unityads?: CordovaUnityAdsPlugin;
    onUnityAdsRewarded?: (placementId?: string) => void;
    onUnityAdsShowComplete?: (placementId?: string, state?: string) => void;
    onRewardedVideoCompleted?: (placementId?: string) => void;
    onUnityAdsSkipped?: (placementId?: string) => void;
    onUnityAdsFailed?: (message?: string) => void;
    onUnityAdsShowFailure?: (placementId?: string, message?: string) => void;
    onUnityAdsInterstitialClosed?: (placementId?: string) => void;
    onUnityAdsClosed?: (placementId?: string) => void;
    onInterstitialClosed?: (placementId?: string) => void;
    onAdRewarded?: (placementId?: string) => void;
    onAdSkipped?: (placementId?: string) => void;
    onAdFailed?: (message?: string) => void;
    onAdClosed?: (placementId?: string) => void;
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
    window.JSInterface ??
    window.WebViewBridge ??
    null
  );
}

function getCapacitorUnityPlugin(): CapacitorUnityAdsPlugin | null {
  if (typeof window === 'undefined') return null;
  return (
    window.Capacitor?.Plugins?.UnityAds ??
    window.Capacitor?.Plugins?.UnityAdsPlugin ??
    null
  );
}

function getCordovaUnityPlugin(): CordovaUnityAdsPlugin | null {
  if (typeof window === 'undefined') return null;
  return window.cordova?.plugins?.unityads ?? window.unityads ?? null;
}

export function hasUnityAdsBridge(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    getNativeBridge() ||
      getCapacitorUnityPlugin() ||
      getCordovaUnityPlugin() ||
      window.ReactNativeWebView?.postMessage ||
      window.AppInventor?.setWebViewString
  );
}

/**
 * Initializes the native Android / Capacitor / Cordova Unity Ads SDK bridge if present.
 */
export function initUnityAds(): boolean {
  if (typeof window === 'undefined') return false;

  const plugin = getCapacitorUnityPlugin();
  const cordovaPlugin = getCordovaUnityPlugin();
  const bridge = getNativeBridge();

  if (!initializedBridge && UNITY_GAME_ID) {
    initializedBridge = true;
    try {
      if (plugin?.initialize) {
        void plugin.initialize({ gameId: UNITY_GAME_ID, testMode: UNITY_TEST_MODE });
      }
      if (cordovaPlugin?.setUp) {
        cordovaPlugin.setUp(UNITY_GAME_ID, UNITY_TEST_MODE);
      }
      if (bridge?.initialize) {
        bridge.initialize(UNITY_GAME_ID, UNITY_TEST_MODE);
      } else if (bridge?.init) {
        bridge.init(UNITY_GAME_ID, UNITY_TEST_MODE);
      }
      if (window.ReactNativeWebView?.postMessage) {
        window.ReactNativeWebView.postMessage(
          JSON.stringify({
            type: 'UNITY_ADS_INIT',
            gameId: UNITY_GAME_ID,
            testMode: UNITY_TEST_MODE,
          })
        );
      }
    } catch {
      // Ignore bridge initialization failure on unsupported hosts
    }
  }

  return hasUnityAdsBridge();
}

export type UnityRewardedOutcome =
  | { status: 'viewed' }
  | { status: 'dismissed' }
  | { status: 'unavailable' };

/**
 * Shows Unity Ads Rewarded placement (`BP_Rewarded_Android`) via native WebView JS Bridge,
 * Capacitor, Cordova, ReactNativeWebView, or AppInventor. Strictly grants reward on completion.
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
      if (res?.state?.toUpperCase() === 'SKIPPED') {
        return { status: 'dismissed' };
      }
      return { status: 'viewed' };
    } catch {
      soundEngine.setAdMuted(false);
      return { status: 'unavailable' };
    }
  }

  const cordovaPlugin = getCordovaUnityPlugin();
  const bridge = getNativeBridge();
  const rnBridge = window.ReactNativeWebView;
  const appInventor = window.AppInventor;

  const invokeRewarded =
    bridge?.showRewardedAd?.bind(bridge) ??
    bridge?.showRewarded?.bind(bridge) ??
    bridge?.ShowRewarded?.bind(bridge) ??
    bridge?.loadAndShowRewarded?.bind(bridge) ??
    bridge?.showAd?.bind(bridge) ??
    bridge?.ShowAd?.bind(bridge) ??
    cordovaPlugin?.showRewardedVideoAd?.bind(cordovaPlugin);

  if (!invokeRewarded && !rnBridge?.postMessage && !appInventor?.setWebViewString) {
    return { status: 'unavailable' };
  }

  return new Promise<UnityRewardedOutcome>((resolve) => {
    let settled = false;

    const prevOnUnityRewarded = window.onUnityAdsRewarded;
    const prevOnUnityShowComplete = window.onUnityAdsShowComplete;
    const prevOnRewardedVideoCompleted = window.onRewardedVideoCompleted;
    const prevOnUnitySkipped = window.onUnityAdsSkipped;
    const prevOnUnityFailed = window.onUnityAdsFailed;
    const prevOnUnityShowFailure = window.onUnityAdsShowFailure;
    const prevOnAdRewarded = window.onAdRewarded;
    const prevOnAdSkipped = window.onAdSkipped;
    const prevOnAdFailed = window.onAdFailed;

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      window.onUnityAdsRewarded = prevOnUnityRewarded;
      window.onUnityAdsShowComplete = prevOnUnityShowComplete;
      window.onRewardedVideoCompleted = prevOnRewardedVideoCompleted;
      window.onUnityAdsSkipped = prevOnUnitySkipped;
      window.onUnityAdsFailed = prevOnUnityFailed;
      window.onUnityAdsShowFailure = prevOnUnityShowFailure;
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
    window.onUnityAdsShowComplete = (p?: string, state?: string) => {
      prevOnUnityShowComplete?.(p, state);
      if (state && state.toUpperCase() === 'SKIPPED') {
        finish({ status: 'dismissed' });
      } else {
        finish({ status: 'viewed' });
      }
    };
    window.onRewardedVideoCompleted = (p?: string) => {
      prevOnRewardedVideoCompleted?.(p);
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
    window.onUnityAdsShowFailure = (p?: string, msg?: string) => {
      prevOnUnityShowFailure?.(p, msg);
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
      if (invokeRewarded) {
        invokeRewarded(placementId);
      } else if (rnBridge?.postMessage) {
        rnBridge.postMessage(
          JSON.stringify({ type: 'UNITY_AD_REWARDED', placementId })
        );
      } else if (appInventor?.setWebViewString) {
        appInventor.setWebViewString(`unity_rewarded:${placementId}`);
      }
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

  const cordovaPlugin = getCordovaUnityPlugin();
  const bridge = getNativeBridge();
  const rnBridge = window.ReactNativeWebView;
  const appInventor = window.AppInventor;

  const invokeInterstitial =
    bridge?.showInterstitialAd?.bind(bridge) ??
    bridge?.showInterstitial?.bind(bridge) ??
    bridge?.ShowInterstitial?.bind(bridge) ??
    bridge?.showAd?.bind(bridge) ??
    bridge?.ShowAd?.bind(bridge) ??
    cordovaPlugin?.showInterstitialAd?.bind(cordovaPlugin);

  if (!invokeInterstitial && !rnBridge?.postMessage && !appInventor?.setWebViewString) {
    return;
  }

  return new Promise<void>((resolve) => {
    let settled = false;
    const prevClosed = window.onUnityAdsInterstitialClosed;
    const prevUnityClosed = window.onUnityAdsClosed;
    const prevInterstitialClosed = window.onInterstitialClosed;
    const prevAdClosed = window.onAdClosed;
    const prevFailed = window.onUnityAdsFailed;

    const cleanup = () => {
      window.clearTimeout(timer);
      window.onUnityAdsInterstitialClosed = prevClosed;
      window.onUnityAdsClosed = prevUnityClosed;
      window.onInterstitialClosed = prevInterstitialClosed;
      window.onAdClosed = prevAdClosed;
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
    window.onUnityAdsClosed = (p?: string) => {
      prevUnityClosed?.(p);
      finish();
    };
    window.onInterstitialClosed = (p?: string) => {
      prevInterstitialClosed?.(p);
      finish();
    };
    window.onAdClosed = (p?: string) => {
      prevAdClosed?.(p);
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
      if (invokeInterstitial) {
        invokeInterstitial(placementId);
      } else if (rnBridge?.postMessage) {
        rnBridge.postMessage(
          JSON.stringify({ type: 'UNITY_AD_INTERSTITIAL', placementId })
        );
      } else if (appInventor?.setWebViewString) {
        appInventor.setWebViewString(`unity_interstitial:${placementId}`);
      }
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

  const cordovaPlugin = getCordovaUnityPlugin();
  if (cordovaPlugin?.showBannerAd) {
    try {
      cordovaPlugin.showBannerAd(placementId);
      return true;
    } catch {
      return false;
    }
  }

  const bridge = getNativeBridge();
  const invokeBanner =
    bridge?.showBanner?.bind(bridge) ??
    bridge?.ShowBanner?.bind(bridge) ??
    bridge?.loadBanner?.bind(bridge);

  if (invokeBanner) {
    try {
      invokeBanner(placementId);
      return true;
    } catch {
      return false;
    }
  }

  if (window.ReactNativeWebView?.postMessage) {
    window.ReactNativeWebView.postMessage(
      JSON.stringify({ type: 'UNITY_AD_BANNER_SHOW', placementId })
    );
    return true;
  }

  if (window.AppInventor?.setWebViewString) {
    window.AppInventor.setWebViewString(`unity_banner_show:${placementId}`);
    return true;
  }

  return false;
}

export function hideUnityBanner(): void {
  if (typeof window === 'undefined') return;

  const plugin = getCapacitorUnityPlugin();
  if (plugin?.hideBanner) {
    void plugin.hideBanner().catch(() => {});
  }

  const cordovaPlugin = getCordovaUnityPlugin();
  if (cordovaPlugin?.hideBannerAd) {
    try {
      cordovaPlugin.hideBannerAd();
    } catch {
      // Ignore
    }
  }

  const bridge = getNativeBridge();
  const invokeHide = bridge?.hideBanner?.bind(bridge) ?? bridge?.HideBanner?.bind(bridge);
  if (invokeHide) {
    try {
      invokeHide();
    } catch {
      // Ignore
    }
  }

  if (window.ReactNativeWebView?.postMessage) {
    window.ReactNativeWebView.postMessage(
      JSON.stringify({ type: 'UNITY_AD_BANNER_HIDE' })
    );
  }

  if (window.AppInventor?.setWebViewString) {
    window.AppInventor.setWebViewString('unity_banner_hide');
  }
}
