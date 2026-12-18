import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Film, Lightbulb, RefreshCw, Sparkles, WifiOff } from 'lucide-react';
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

type AdLoadState = 'checking' | 'offline' | 'playing' | 'dismissed' | 'claimed';

export const VideoRewardModal: React.FC<VideoRewardModalProps> = ({
  rewardAmount = VIDEO_REWARD_AMOUNT,
  onClaimReward,
  onClose,
}) => {
  const isOnline = useOnlineStatus();
  const [adState, setAdState] = useState<AdLoadState>('checking');
  const [secondsLeft, setSecondsLeft] = useState(5);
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
      setSecondsLeft(0);
      setAdState('claimed');
      return;
    }

    if (unityOutcome.status === 'dismissed') {
      soundEngine.playError();
      setAdState('dismissed');
      return;
    }

    // Fallback Brain Break clip when running outside a native Unity Ads WebView bridge
    setSecondsLeft(5);
    setAdState('playing');
  }, []);

  useEffect(() => {
    void verifyAndLoadAd();
  }, [verifyAndLoadAd]);

  // If connection drops while loading or playing the ad, prompt for WiFi / Mobile Data
  useEffect(() => {
    if (!isOnline && (adState === 'checking' || adState === 'playing')) {
      setAdState('offline');
    } else if (isOnline && adState === 'offline') {
      void verifyAndLoadAd();
    }
  }, [isOnline, adState, verifyAndLoadAd]);

  useEffect(() => {
    if (adState !== 'playing' || secondsLeft <= 0) return;
    const id = window.setTimeout(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [adState, secondsLeft]);

  const progressPct =
    adState === 'playing' || adState === 'claimed' ? ((5 - secondsLeft) / 5) * 100 : 0;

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
        ) : (
          <>
            <div className="w-full rounded-2xl bg-[#1E1B18] text-white p-4 border-[3px] border-[#1E1B18] flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 text-amber-300 font-display font-bold text-sm">
                <Film className="w-4 h-4" />
                <span>
                  {adState === 'checking' ? 'CONNECTING TO AD...' : 'REWARDED BRAIN CLIP'}
                </span>
              </div>
              <BrainMascot mood={secondsLeft === 0 ? 'cheering' : 'happy'} size={104} />
              <p className="font-hand text-base text-slate-200">
                {adState === 'checking'
                  ? 'Loading Unity Ad over WiFi or Mobile Data...'
                  : secondsLeft > 0
                    ? `Wait ${secondsLeft}s to unlock your bonus lightbulbs...`
                    : 'Clip complete! Claim your reward below.'}
              </p>

              <div className="w-full h-3 rounded-full bg-slate-700 overflow-hidden border border-slate-500">
                <div
                  className="h-full bg-[#4ADE80] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {adState !== 'claimed' ? (
              <button
                type="button"
                disabled={adState !== 'playing' || secondsLeft > 0}
                onClick={() => {
                  if (claimedRef.current) return;
                  claimedRef.current = true;
                  soundEngine.playCoin();
                  setAdState('claimed');
                  onClaimReward();
                }}
                className="sketch-btn w-full py-3 rounded-2xl bg-[#4ADE80] disabled:bg-slate-200 disabled:text-slate-500 font-display font-bold text-lg flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                <span>
                  {adState === 'checking'
                    ? 'Loading ad...'
                    : secondsLeft > 0
                      ? `Reward ready in ${secondsLeft}s`
                      : `Claim +${rewardAmount} Lightbulbs`}
                </span>
              </button>
            ) : (
              <div className="w-full p-3 rounded-2xl bg-[#FEF08A] border-[2.5px] border-[#1E1B18] font-display font-bold text-base flex items-center justify-center gap-2">
                <Lightbulb className="w-5 h-5 fill-[#F59E0B]" />
                <span>+{rewardAmount} Lightbulbs Added!</span>
              </div>
            )}
          </>
        )}
      </div>
    </ModalShell>
  );
};
