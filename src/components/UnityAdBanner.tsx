import React, { useEffect } from 'react';
import {
  hasUnityAdsBridge,
  hideUnityBanner,
  showUnityBanner,
  UNITY_PLACEMENTS,
} from '../utils/unityAds';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface UnityAdBannerProps {
  adsDisabled: boolean;
}

/**
 * Controls Unity Ads Banner placement (`BP_Banner_Android`) via the native Android/Capacitor bridge.
 * Reserves bottom spacing only when a native banner bridge is active and ads are enabled.
 */
export const UnityAdBanner: React.FC<UnityAdBannerProps> = ({ adsDisabled }) => {
  const isOnline = useOnlineStatus();
  const bridgeActive = hasUnityAdsBridge();
  const shouldShow = !adsDisabled && isOnline && bridgeActive;

  useEffect(() => {
    if (!shouldShow) {
      hideUnityBanner();
      return;
    }
    showUnityBanner(UNITY_PLACEMENTS.banner);
    return () => {
      hideUnityBanner();
    };
  }, [shouldShow]);

  const nativeBannerManaged =
    typeof window !== 'undefined' &&
    Boolean(window.UnityAdsBridge?.isNativeBannerManaged?.());

  if (!shouldShow || nativeBannerManaged) return null;

  return (
    <div
      aria-label={`Unity Ads Banner (${UNITY_PLACEMENTS.banner})`}
      data-unity-placement={UNITY_PLACEMENTS.banner}
      className="shrink-0 w-full h-[52px] border-t border-blue-200/60 bg-[#FFFDF7]/95"
    />
  );
};
