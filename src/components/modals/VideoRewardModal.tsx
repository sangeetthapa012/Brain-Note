import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Film, Lightbulb, RefreshCw, WifiOff } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { VIDEO_REWARD_AMOUNT } from '../../utils/currencyManager';
import { soundEngine } from '../../utils/sound';
import { BrainMascot } from '../BrainMascot';
import { checkLiveInternetConnection } from '../../utils/networkSpeed';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { showUnityRewardedAd, UNITY_PLACEMENTS } from '../../utils/unityAds';

interface VideoRewardModalProps {
  rewardAmount?: number;
  onClaimReward: () => void;
  onClose: () => void;
}

type AdLoadState = 'checking' | 'offline' | 'unavailable' | 'dismissed' | 'claimed';

export const VideoRewardModal: React.FC<VideoRewardModalProps> = ({
  rewardAmount = VIDEO_REWARD_AMOUNT,
  onClaimReward,
  onClose,
}) => {
  const isOnline = useOnlineStatus();
  const [adState, setAdState] = useState<AdLoadState>('checking');
  const mountedRef = useRef(true);
  const claimedRef = useRef(false);
  const onClaimRef = useRef(onClaimReward);
  onClaimRef.current = onClaimReward;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const verifyAndLoadAd = useCallback(async () => {
    setAdState('checking');
    const ok = await checkLiveInternetConnection();
    if (!mountedRef.current) return;
    if (!ok) {
      setAdState('offline');
      return;
    }

    const unityOutcome = await showUnityRewardedAd(UNITY_PLACEMENTS.rewarded);
    if (!mountedRef.current) return;

    if (unityOutcome.status === 'viewed') {
      if (!claimedRef.current) {
        claimedRef.current = true;
        soundEngine.playCoin();
        onClaimRef.current();
      }
      setAdState('claimed');
      return;
    }

    if (unityOutcome.status === 'dismissed') {
      soundEngine.playError();
      setAdState('dismissed');
      return;
    }

    soundEngine.playError();
    setAdState('unavailable');
  }, []);

  useEffect(() => {
    void verifyAndLoadAd();
  }, [verifyAndLoadAd]);

  // If connection drops while checking for an ad, prompt for WiFi / Mobile Data
  useEffect(() => {
    if (!isOnline && adState === 'checking') {
      setAdState('offline');
    } else if (isOnline && adState === 'offline') {
      void verifyAndLoadAd();
    }
  }, [isOnline, adState, verifyAndLoadAd]);

  return (
    <ModalShell title="BRAIN BREAK BONUS" accentColor="#DDD6FE" onClose={onClose}>
      <div className="flex flex-col items-center text-center gap-3">
        {adState === 'offline' ? (
          <div className="w-full rounded-2xl bg-[#FEF2F2] text-[#1E1B18] p-5 border-[3px] border-[#1E1B18] flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[#FCA5A5] border-[2.5px] border-[#1E1B18] flex items-center justify-center">
              <WifiOff className="w-7 h-7 text-[#1E1B18]" />
            </div>
            <h3 className="font-display font-bold text-lg text-[#991B1B]">
              Connect to WiFi or Mobile Data
            </h3>
            <p className="font-hand text-base text-slate-700 leading-snug">
              An active internet connection is required to load this ad and earn +{rewardAmount} bonus lightbulbs.
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                void verifyAndLoadAd();
              }}
              className="sketch-btn w-full py-2.5 rounded-2xl bg-[#FDE047] font-display font-bold text-base flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Connection</span>
            </button>
          </div>
        ) : adState === 'unavailable' ? (
          <div className="w-full rounded-2xl bg-[#FFFBEB] text-[#1E1B18] p-5 border-[3px] border-[#1E1B18] flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[#FDE68A] border-[2.5px] border-[#1E1B18] flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-[#92400E]" />
            </div>
            <h3 className="font-display font-bold text-lg text-[#92400E]">
              Ad isn't available for now
            </h3>
            <p className="font-hand text-base text-slate-700 leading-snug">
              Please try again later. No reward was added.
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onClose();
              }}
              className="sketch-btn w-full py-2.5 rounded-2xl bg-[#FDE047] font-display font-bold text-base flex items-center justify-center gap-2"
            >
              <span>Close</span>
            </button>
          </div>
        ) : adState === 'dismissed' ? (
          <div className="w-full rounded-2xl bg-[#FFFBEB] text-[#1E1B18] p-5 border-[3px] border-[#1E1B18] flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[#FDE68A] border-[2.5px] border-[#1E1B18] flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-[#92400E]" />
            </div>
            <h3 className="font-display font-bold text-lg text-[#92400E]">
              Ad Closed Early
            </h3>
            <p className="font-hand text-base text-slate-700 leading-snug">
              Watch the complete ad to unlock your +{rewardAmount} lightbulbs reward.
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                void verifyAndLoadAd();
              }}
              className="sketch-btn w-full py-2.5 rounded-2xl bg-[#4ADE80] font-display font-bold text-base flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Watch Again</span>
            </button>
          </div>
        ) : adState === 'claimed' ? (
          <div className="w-full p-4 rounded-2xl bg-[#FEF08A] border-[2.5px] border-[#1E1B18] flex flex-col items-center gap-3">
            <BrainMascot mood="cheering" size={96} />
            <div className="font-display font-bold text-base flex items-center justify-center gap-2">
              <Lightbulb className="w-5 h-5 fill-[#F59E0B]" />
              <span>+{rewardAmount} Lightbulbs Added!</span>
            </div>
          </div>
        ) : (
          <div className="w-full rounded-2xl bg-[#1E1B18] text-white p-4 border-[3px] border-[#1E1B18] flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-amber-300 font-display font-bold text-sm">
              <Film className="w-4 h-4" />
              <span>CONNECTING TO AD...</span>
            </div>
            <BrainMascot mood="happy" size={104} />
            <p className="font-hand text-base text-slate-200">
              Loading Unity Ad over WiFi or Mobile Data...
            </p>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
