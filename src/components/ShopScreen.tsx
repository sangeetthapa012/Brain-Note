import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Gift,
  Play,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { GameProgress, RefreshGrantsResult } from '../types/game';
import { soundEngine } from '../utils/sound';
import { submitPurchaseRequest } from '../utils/cloudSave';
import { ModalShell } from './modals/ModalShell';

export interface ShopPurchasePayload {
  id: string;
  title: string;
  priceLabel: string;
  bulbs: number;
  unlockVip?: boolean;
  removeAds?: boolean;
}

interface ShopScreenProps {
  progress: GameProgress;
  authUser: User | null;
  isAdmin: boolean;
  onBack: () => void;
  onOpenHistory: () => void;
  onWatchFreeAd: () => void;
  onRequireLogin: () => void;
  onCheckApproval: () => Promise<RefreshGrantsResult>;
  onOpenAdmin: () => void;
  onClaimSocial: (platformId: string, label: string) => void;
}

/* Hand-drawn SVG illustrations matching the Shop reference cards */
const HandBulbSvg: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 64 64" className={className}>
    <path
      d="M 22 42 C 13 35, 11 22, 18 14 C 25 6, 39 6, 46 14 C 53 22, 51 35, 42 42 L 40 48 L 24 48 Z"
      fill="#FDE047"
      stroke="#1E1B18"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <rect x="25" y="48" width="14" height="9" rx="3" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="3" />
    <path d="M 27 28 Q 32 20 37 28" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const NoAdsTvSvg: React.FC<{ size?: number }> = ({ size = 62 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80">
    <line x1="30" y1="18" x2="22" y2="8" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="48" y1="18" x2="56" y2="8" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
    <rect x="16" y="18" width="48" height="38" rx="6" fill="#E2E8F0" stroke="#1E1B18" strokeWidth="3.5" />
    <rect x="22" y="24" width="28" height="26" rx="3" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="2.5" />
    <polygon points="32,31 44,37 32,43" fill="#EF4444" stroke="#1E1B18" strokeWidth="2" />
    <circle cx="57" cy="28" r="2.2" fill="#1E1B18" />
    <circle cx="57" cy="36" r="2.2" fill="#1E1B18" />
    <circle cx="57" cy="44" r="2.2" fill="#1E1B18" />
    {/* Red prohibition circle + slash */}
    <circle cx="40" cy="40" r="28" fill="none" stroke="#EF4444" strokeWidth="6" />
    <circle cx="40" cy="40" r="28" fill="none" stroke="#1E1B18" strokeWidth="2.2" />
    <line x1="20" y1="20" x2="60" y2="60" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
    <line x1="18" y1="22" x2="58" y2="62" stroke="#1E1B18" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const VipBrainSvg: React.FC = () => (
  <svg width="108" height="84" viewBox="0 0 140 108">
    {/* Subtle lightbulbs at feet */}
    <ellipse cx="30" cy="88" rx="10" ry="7" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
    <ellipse cx="110" cy="88" rx="10" ry="7" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
    {/* Arms */}
    <path d="M 32 58 Q 16 48 18 36" fill="none" stroke="#1E1B18" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M 108 58 Q 124 48 122 36" fill="none" stroke="#1E1B18" strokeWidth="4.5" strokeLinecap="round" />
    {/* Legs */}
    <path d="M 54 80 L 52 94 M 86 80 L 88 94" stroke="#1E1B18" strokeWidth="4.5" strokeLinecap="round" />
    {/* Brain body */}
    <path
      d="M 40 78 C 24 76, 22 52, 34 42 C 36 28, 54 24, 70 28 C 86 24, 104 28, 106 42 C 118 52, 116 76, 100 78 Z"
      fill="#F9A8D4"
      stroke="#1E1B18"
      strokeWidth="3.5"
    />
    {/* Crown */}
    <polygon points="54,28 52,10 64,20 70,8 76,20 88,10 86,28" fill="#FACC15" stroke="#1E1B18" strokeWidth="3" strokeLinejoin="round" />
    {/* Sunglasses */}
    <rect x="40" y="42" width="24" height="16" rx="5" fill="#1E1B18" />
    <rect x="76" y="42" width="24" height="16" rx="5" fill="#1E1B18" />
    <line x1="64" y1="48" x2="76" y2="48" stroke="#1E1B18" strokeWidth="3.5" />
    <line x1="45" y1="46" x2="52" y2="54" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="81" y1="46" x2="88" y2="54" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 60 66 Q 70 74 80 66" fill="none" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const BulbBundleSvg: React.FC = () => (
  <svg width="78" height="58" viewBox="0 0 90 68">
    <g transform="rotate(-24 30 34)">
      <ellipse cx="28" cy="24" rx="12" ry="15" fill="#FDE047" stroke="#1E1B18" strokeWidth="3" />
      <rect x="23" y="38" width="10" height="8" rx="2" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="2.5" />
    </g>
    <g transform="rotate(24 60 34)">
      <ellipse cx="62" cy="24" rx="12" ry="15" fill="#FDE047" stroke="#1E1B18" strokeWidth="3" />
      <rect x="57" y="38" width="10" height="8" rx="2" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="2.5" />
    </g>
    <ellipse cx="45" cy="22" rx="13" ry="16" fill="#FACC15" stroke="#1E1B18" strokeWidth="3" />
    <rect x="39" y="37" width="12" height="9" rx="2" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="2.5" />
  </svg>
);

const BulbPileSvg: React.FC = () => (
  <svg width="94" height="58" viewBox="0 0 110 66">
    {[
      { x: 24, y: 40, r: -30 },
      { x: 46, y: 36, r: -10 },
      { x: 68, y: 38, r: 15 },
      { x: 86, y: 42, r: 35 },
      { x: 36, y: 22, r: -18 },
      { x: 58, y: 20, r: 12 },
      { x: 74, y: 26, r: 28 },
    ].map((b, i) => (
      <g key={i} transform={`translate(${b.x}, ${b.y}) rotate(${b.r})`}>
        <ellipse cx="0" cy="0" rx="10" ry="12" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
        <rect x="-4" y="10" width="8" height="6" rx="1.5" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="2" />
      </g>
    ))}
  </svg>
);

const BulbSackSvg: React.FC = () => (
  <svg width="106" height="62" viewBox="0 0 120 70">
    {/* Sack */}
    <path d="M 14 26 Q 10 50 32 48 Q 52 46 50 26 Q 48 14 28 16 Z" fill="#92400E" stroke="#1E1B18" strokeWidth="3" />
    <rect x="24" y="24" width="12" height="12" fill="#B45309" stroke="#1E1B18" strokeWidth="1.8" strokeDasharray="3 2" />
    {/* Spilling bulbs */}
    {[
      { x: 60, y: 34, r: 20 },
      { x: 76, y: 44, r: 45 },
      { x: 92, y: 36, r: -15 },
      { x: 104, y: 48, r: 30 },
      { x: 66, y: 50, r: -25 },
      { x: 84, y: 24, r: 10 },
    ].map((b, i) => (
      <g key={i} transform={`translate(${b.x}, ${b.y}) rotate(${b.r})`}>
        <ellipse cx="0" cy="0" rx="8" ry="10" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
        <rect x="-3.5" y="9" width="7" height="5" rx="1.5" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="2" />
      </g>
    ))}
  </svg>
);

const BulbChestSvg: React.FC = () => (
  <svg width="104" height="72" viewBox="0 0 120 82">
    {/* Overflowing bulbs */}
    {[
      { x: 34, y: 26, r: -20 },
      { x: 52, y: 18, r: 5 },
      { x: 70, y: 22, r: 18 },
      { x: 84, y: 30, r: 32 },
    ].map((b, i) => (
      <g key={i} transform={`translate(${b.x}, ${b.y}) rotate(${b.r})`}>
        <ellipse cx="0" cy="0" rx="9" ry="11" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
      </g>
    ))}
    {/* Open wooden chest */}
    <rect x="22" y="34" width="72" height="36" rx="4" fill="#92400E" stroke="#1E1B18" strokeWidth="3" />
    <line x1="22" y1="48" x2="94" y2="48" stroke="#1E1B18" strokeWidth="2.5" />
    <rect x="53" y="42" width="10" height="12" rx="2" fill="#94A3B8" stroke="#1E1B18" strokeWidth="2.5" />
    {/* Scattered floor bulbs */}
    <ellipse cx="16" cy="70" rx="8" ry="6" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
    <ellipse cx="60" cy="72" rx="8" ry="6" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
    <ellipse cx="98" cy="70" rx="8" ry="6" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.5" />
  </svg>
);

export const ShopScreen: React.FC<ShopScreenProps> = ({
  progress,
  authUser,
  isAdmin,
  onBack,
  onOpenHistory,
  onWatchFreeAd,
  onRequireLogin,
  onCheckApproval,
  onOpenAdmin,
  onClaimSocial,
}) => {
  const [requestItem, setRequestItem] = useState<ShopPurchasePayload | null>(null);
  const [sendingRequest, setSendingRequest] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const isVip = Boolean(progress.shop?.isVip);
  const adsRemoved = Boolean(progress.shop?.adsRemoved);
  const claimedSocials = progress.shop?.claimedSocials || [];

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setToast(null);
    }, 2600);
  };

  const setConfirmItem = (item: ShopPurchasePayload) => {
    if (!authUser) {
      onRequireLogin();
      return;
    }
    setRequestItem(item);
  };

  const handleSendRequestToAdmin = async () => {
    if (!requestItem || !authUser) return;
    setSendingRequest(true);
    try {
      await submitPurchaseRequest(authUser, requestItem);
      soundEngine.playCoin();
      showToast(`Request for "${requestItem.title}" sent to Admin!`);
      setRequestItem(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send request.');
    } finally {
      setSendingRequest(false);
    }
  };

  const handleRefreshAccess = async () => {
    setCheckingAccess(true);
    try {
      const res = await onCheckApproval();
      showToast(
        res.anyGrant
          ? 'Admin-granted rewards synced to your account!'
          : 'No new admin grants found yet.'
      );
      if (res.anyGrant) setRequestItem(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not sync admin access.');
    } finally {
      setCheckingAccess(false);
    }
  };

  const handleCopyEmail = async () => {
    if (!authUser?.email) return;
    try {
      await navigator.clipboard?.writeText(authUser.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const socialChannels = [
    { id: 'youtube', name: 'YouTube', bg: '#DC2626' },
    { id: 'tiktok', name: 'TikTok', bg: '#111827' },
    { id: 'instagram', name: 'Instagram', bg: 'linear-gradient(135deg, #F59E0B, #EC4899, #7C3AED)' },
    { id: 'facebook', name: 'Facebook', bg: '#2563EB' },
  ];

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden">
      {/* Top SHOP Header matching screenshot */}
      <header className="shrink-0 flex items-center justify-between px-4 pt-2 pb-2">
        <button
          type="button"
          aria-label="Back"
          onClick={() => {
            soundEngine.playTap();
            onBack();
          }}
          className="sketch-btn w-10 h-10 rounded-full bg-[#FDE047] flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </button>

        <h2 className="font-display font-bold text-2xl tracking-wide text-[#1E1B18]">
          SHOP
        </h2>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onOpenAdmin();
              }}
              className="sketch-btn h-9 px-2.5 rounded-full bg-[#4ADE80] flex items-center gap-1 font-display font-bold text-xs"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>ADMIN</span>
            </button>
          )}
          <button
            type="button"
            aria-label="Lightbulb Balance & History"
            onClick={() => {
              soundEngine.playTap();
              onOpenHistory();
            }}
            className="relative h-9 pl-4 pr-7 rounded-full bg-white border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] flex items-center justify-center"
          >
            <span className="font-display font-bold text-base tabular-nums">
              {progress.lightbulbs}
            </span>
            <span className="absolute -right-2.5 -top-1">
              <HandBulbSvg className="w-9 h-9" />
            </span>
          </button>
        </div>
      </header>

      {/* Thin pink/red margin divider under Shop header */}
      <div className="w-full h-[2px] bg-red-400/75 shrink-0" />

      {/* Gmail Sign-in / Admin Access Banner */}
      <div className="mx-3.5 mt-2 px-3 py-1.5 rounded-xl bg-[#FEF9C3] border-2 border-[#1E1B18] flex items-center justify-between gap-2 shrink-0">
        {authUser ? (
          <>
            <span className="font-hand text-xs font-bold truncate">
              Gmail: {authUser.email}
            </span>
            <button
              type="button"
              disabled={checkingAccess}
              onClick={() => void handleRefreshAccess()}
              className="px-2 py-0.5 rounded-lg bg-white border border-[#1E1B18] font-display font-bold text-[10px] flex items-center gap-1 shrink-0"
            >
              <RefreshCw className={`w-3 h-3 ${checkingAccess ? 'animate-spin' : ''}`} />
              <span>Sync Access</span>
            </button>
          </>
        ) : (
          <>
            <span className="font-hand text-xs font-bold">
              Sign in with Google for VIP &amp; Shop access
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onRequireLogin();
              }}
              className="px-2.5 py-0.5 rounded-lg bg-[#FDBA74] border border-[#1E1B18] font-display font-bold text-[10px] shrink-0"
            >
              Sign In
            </button>
          </>
        )}
      </div>

      {toast && (
        <div className="mx-4 mt-2 px-3 py-1.5 rounded-xl bg-[#DCFCE7] border-2 border-[#1E1B18] text-center font-display font-bold text-xs animate-pop-in shrink-0">
          {toast}
        </div>
      )}

      {/* Scrollable Shop Cards Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3 flex flex-col gap-3">
        {/* Row 1: BECOME A VIP! + remove ads */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* BECOME A VIP! */}
          <div className="rounded-2xl bg-[#FEF08A] border-[2.5px] border-[#1E1B18] p-2.5 flex flex-col items-center justify-between text-center shadow-[0_3px_0_#1E1B18]">
            <VipBrainSvg />
            <div className="font-display font-bold text-sm text-[#DC2626] leading-tight mt-0.5">
              BECOME A VIP!
            </div>
            {/* Mini perk icons row */}
            <div className="flex items-center justify-center gap-0.5 my-1.5">
              <span className="w-5 h-5 rounded-full bg-[#E9D5FF] border border-[#1E1B18] flex items-center justify-center">
                <Calendar className="w-3 h-3" />
              </span>
              <span className="text-[10px] font-bold">+</span>
              <span className="w-5 h-5 rounded-full bg-[#FED7AA] border border-[#1E1B18] flex items-center justify-center text-[9px] font-bold">
                AD
              </span>
              <span className="text-[10px] font-bold">+</span>
              <span className="w-5 h-5 rounded-full bg-[#FDE68A] border border-[#1E1B18] flex items-center justify-center">
                <Gift className="w-3 h-3" />
              </span>
              <span className="text-[10px] font-bold">+</span>
              <span className="w-5 h-5 rounded-full bg-[#BAE6FD] border border-[#1E1B18] flex items-center justify-center">
                <Search className="w-3 h-3" />
              </span>
              <span className="text-[10px] font-bold">+</span>
              <span className="w-5 h-5 rounded-full bg-[#FBCFE8] border border-[#1E1B18] flex items-center justify-center">
                <Play className="w-3 h-3" />
              </span>
            </div>
            <button
              type="button"
              disabled={isVip}
              onClick={() => {
                soundEngine.playTap();
                setConfirmItem({
                  id: 'vip_pack',
                  title: 'VIP Membership',
                  priceLabel: 'USD 9.99',
                  bulbs: 200,
                  unlockVip: true,
                  removeAds: true,
                });
              }}
              className="sketch-btn w-full py-1.5 rounded-full bg-[#FB923C] disabled:bg-[#4ADE80] font-display font-bold text-base"
            >
              {isVip ? 'VIP ACTIVE' : 'VIP'}
            </button>
          </div>

          {/* remove ads */}
          <div className="rounded-2xl bg-[#FED7AA] border-[2.5px] border-[#1E1B18] p-2.5 flex flex-col items-center justify-between text-center shadow-[0_3px_0_#1E1B18]">
            <div className="mt-1">
              <NoAdsTvSvg size={64} />
            </div>
            <div>
              <div className="font-display font-bold text-base text-[#1E1B18] leading-tight">
                remove ads
              </div>
              <p className="font-hand text-[10px] text-slate-700 leading-tight mt-0.5">
                *Does not remove rewarded ads
              </p>
            </div>
            <button
              type="button"
              disabled={adsRemoved}
              onClick={() => {
                soundEngine.playTap();
                setConfirmItem({
                  id: 'remove_ads',
                  title: 'Remove Ads',
                  priceLabel: 'USD 4.99',
                  bulbs: 0,
                  removeAds: true,
                });
              }}
              className="sketch-btn w-full py-1.5 mt-2 rounded-full bg-[#A3E635] disabled:bg-slate-200 font-display font-bold text-sm"
            >
              {adsRemoved ? 'OWNED' : 'USD 4.99'}
            </button>
          </div>
        </div>

        {/* Row 2: +20% COOLEST OFFER! + +25% BEST CHOICE */}
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          {/* +20% COOLEST OFFER! */}
          <div className="relative rounded-2xl bg-[#CFFAFE] border-[2.5px] border-[#1E1B18] p-2.5 pt-5 flex flex-col items-center justify-between text-center shadow-[0_3px_0_#1E1B18]">
            {/* Top red ribbon */}
            <div className="absolute -top-3 inset-x-1 flex items-center justify-center">
              <span className="px-2 py-0.5 rounded-full bg-[#DC2626] border-2 border-[#1E1B18] text-white font-display font-bold text-[10px] whitespace-nowrap">
                +20% COOLEST OFFER!
              </span>
            </div>
            <div className="relative flex items-center justify-center">
              <BulbPileSvg />
              <div className="absolute">
                <NoAdsTvSvg size={42} />
              </div>
            </div>
            <div className="flex items-center justify-center gap-1 font-display font-bold text-lg">
              <span>300 +</span>
              <NoAdsTvSvg size={22} />
            </div>
            <p className="font-hand text-[10px] text-slate-700 leading-tight">
              *Does not remove rewarded ads
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setConfirmItem({
                  id: 'coolest_300',
                  title: '300 Lightbulbs + No Ads',
                  priceLabel: 'USD 4.99',
                  bulbs: 300,
                  removeAds: true,
                });
              }}
              className="sketch-btn w-full py-1.5 mt-1.5 rounded-full bg-[#A3E635] font-display font-bold text-sm"
            >
              USD 4.99
            </button>
          </div>

          {/* +25% BEST CHOICE */}
          <div className="relative rounded-2xl bg-[#F3E8FF] border-[2.5px] border-[#1E1B18] p-2.5 pt-5 flex flex-col items-center justify-between text-center shadow-[0_3px_0_#1E1B18]">
            <div className="absolute -top-3 inset-x-1 flex items-center justify-center">
              <span className="px-2 py-0.5 rounded-full bg-[#DC2626] border-2 border-[#1E1B18] text-white font-display font-bold text-[10px] whitespace-nowrap">
                +25% BEST CHOICE
              </span>
            </div>
            <div className="relative flex items-center justify-center">
              <BulbSackSvg />
              <div className="absolute left-3">
                <NoAdsTvSvg size={40} />
              </div>
            </div>
            <div className="flex items-center justify-center gap-1 font-display font-bold text-lg">
              <span>1250 +</span>
              <NoAdsTvSvg size={22} />
            </div>
            <p className="font-hand text-[10px] text-slate-700 leading-tight">
              *Does not remove rewarded ads
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setConfirmItem({
                  id: 'best_1250',
                  title: '1250 Lightbulbs + No Ads',
                  priceLabel: 'USD 7.99',
                  bulbs: 1250,
                  removeAds: true,
                });
              }}
              className="sketch-btn w-full py-1.5 mt-1.5 rounded-full bg-[#A3E635] font-display font-bold text-sm"
            >
              USD 7.99
            </button>
          </div>
        </div>

        {/* Row 3: x25 FREE + x250 */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* x25 FREE */}
          <div className="rounded-2xl bg-[#FED7AA] border-[2.5px] border-[#1E1B18] p-2.5 flex flex-col items-center justify-between text-center shadow-[0_3px_0_#1E1B18]">
            <BulbBundleSvg />
            <div className="font-display font-bold text-xl">x25</div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onWatchFreeAd();
              }}
              className="sketch-btn relative w-full py-1.5 mt-1.5 rounded-full bg-[#A3E635] font-display font-bold text-base flex items-center justify-center"
            >
              <span className="absolute -left-1 -top-1 -rotate-12 px-1 py-0.5 rounded bg-[#FB923C] border-2 border-[#1E1B18] text-[8px] font-display font-bold leading-none">
                AD
              </span>
              <span>FREE</span>
            </button>
          </div>

          {/* x250 */}
          <div className="rounded-2xl bg-white border-[2.5px] border-[#1E1B18] p-2.5 flex flex-col items-center justify-between text-center shadow-[0_3px_0_#1E1B18]">
            <BulbBundleSvg />
            <div className="font-display font-bold text-xl">x250</div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setConfirmItem({
                  id: 'pack_250',
                  title: '250 Lightbulbs',
                  priceLabel: 'USD 1.99',
                  bulbs: 250,
                });
              }}
              className="sketch-btn w-full py-1.5 mt-1.5 rounded-full bg-[#A3E635] font-display font-bold text-sm"
            >
              USD 1.99
            </button>
          </div>
        </div>

        {/* Row 4: +40% x700 + x1000 */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* +40% x700 */}
          <div className="relative rounded-2xl bg-white border-[2.5px] border-[#1E1B18] p-2.5 flex flex-col items-center justify-between text-center shadow-[0_3px_0_#1E1B18]">
            <span className="absolute -top-2 -left-2 px-2 py-0.5 rounded-full bg-[#DC2626] border-2 border-[#1E1B18] text-white font-display font-bold text-[10px]">
              +40%
            </span>
            <BulbPileSvg />
            <div className="font-display font-bold text-xl">x700</div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setConfirmItem({
                  id: 'pack_700',
                  title: '700 Lightbulbs',
                  priceLabel: 'USD 2.99',
                  bulbs: 700,
                });
              }}
              className="sketch-btn w-full py-1.5 mt-1.5 rounded-full bg-[#A3E635] font-display font-bold text-sm"
            >
              USD 2.99
            </button>
          </div>

          {/* x1000 */}
          <div className="rounded-2xl bg-white border-[2.5px] border-[#1E1B18] p-2.5 flex flex-col items-center justify-between text-center shadow-[0_3px_0_#1E1B18]">
            <BulbSackSvg />
            <div className="font-display font-bold text-xl">x1000</div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setConfirmItem({
                  id: 'pack_1000',
                  title: '1000 Lightbulbs',
                  priceLabel: 'USD 4.99',
                  bulbs: 1000,
                });
              }}
              className="sketch-btn w-full py-1.5 mt-1.5 rounded-full bg-[#A3E635] font-display font-bold text-sm"
            >
              USD 4.99
            </button>
          </div>
        </div>

        {/* Row 5: Full-Width Chest Card (x2500) */}
        <div className="rounded-2xl bg-white border-[2.5px] border-[#1E1B18] px-3 py-2 flex items-center justify-between gap-2 shadow-[0_3px_0_#1E1B18]">
          <BulbChestSvg />
          <div className="font-display font-bold text-xl">x2500</div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setConfirmItem({
                id: 'pack_2500',
                title: '2500 Lightbulb Chest',
                priceLabel: 'USD 5.99',
                bulbs: 2500,
              });
            }}
            className="sketch-btn px-4 py-2 rounded-full bg-[#A3E635] font-display font-bold text-sm shrink-0"
          >
            USD 5.99
          </button>
        </div>

        {/* Row 6: 4 Social Bonus Buttons (+10 each) */}
        <div className="flex items-center justify-around pt-1 pb-2">
          {socialChannels.map((soc) => {
            const claimed = claimedSocials.includes(soc.id);
            return (
              <button
                key={soc.id}
                type="button"
                aria-label={`${soc.name} +10 Lightbulbs`}
                onClick={() => {
                  if (claimed) {
                    soundEngine.playTap();
                    showToast(`${soc.name} bonus already claimed!`);
                    return;
                  }
                  soundEngine.playCoin();
                  onClaimSocial(soc.id, soc.name);
                  showToast(`+10 Lightbulbs from ${soc.name}!`);
                }}
                style={{ background: soc.bg }}
                className="sketch-btn relative w-14 h-14 rounded-2xl flex items-center justify-center text-white"
              >
                {soc.id === 'youtube' && (
                  <div className="w-8 h-6 rounded-md bg-white flex items-center justify-center">
                    <div className="w-0 h-0 border-l-[8px] border-l-[#DC2626] border-y-[5px] border-y-transparent ml-0.5" />
                  </div>
                )}
                {soc.id === 'tiktok' && (
                  <span className="font-display font-bold text-2xl drop-shadow-[1px_1px_0_#EC4899]">
                    ♪
                  </span>
                )}
                {soc.id === 'instagram' && (
                  <div className="w-8 h-8 rounded-lg border-[2.5px] border-white flex items-center justify-center">
                    <div className="w-3.5 h-3.5 rounded-full border-[2.5px] border-white" />
                  </div>
                )}
                {soc.id === 'facebook' && (
                  <span className="font-display font-bold text-3xl leading-none">f</span>
                )}

                <span className="absolute -bottom-2 -right-2 px-1.5 py-0.5 rounded-full bg-[#FFFDF7] border-2 border-[#1E1B18] text-[#1E1B18] font-display font-bold text-[10px] flex items-center gap-0.5">
                  {claimed ? (
                    <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                  ) : (
                    <>
                      <span>💡+10</span>
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Admin Access Request Modal (no free self-unlock) */}
      {requestItem && authUser && (
        <ModalShell
          title="ADMIN ACCESS REQUIRED"
          accentColor="#FDBA74"
          onClose={() => setRequestItem(null)}
        >
          <div className="flex flex-col items-center text-center gap-3">
            <HandBulbSvg className="w-14 h-14" />
            <div className="font-display font-bold text-lg">{requestItem.title}</div>
            <p className="font-hand text-sm text-slate-700 leading-snug">
              Shop packs and VIP cannot be unlocked for free. Share your Gmail ID with the
              Admin or send an access request for approval.
            </p>

            <div className="w-full p-2.5 rounded-xl bg-[#FEF9C3] border-2 border-[#1E1B18] flex items-center justify-between gap-2">
              <span className="font-display font-bold text-xs truncate">
                {authUser.email}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className="px-2 py-1 rounded-lg bg-white border border-[#1E1B18] font-display font-bold text-[10px] flex items-center gap-1 shrink-0"
              >
                {copiedEmail ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <button
              type="button"
              disabled={sendingRequest}
              onClick={() => void handleSendRequestToAdmin()}
              className="sketch-btn w-full py-2.5 rounded-2xl bg-[#FB923C] disabled:opacity-60 font-display font-bold text-sm flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>
                {sendingRequest ? 'Sending Request...' : 'Request Access from Admin'}
              </span>
            </button>

            <div className="w-full flex gap-2">
              <button
                type="button"
                disabled={checkingAccess}
                onClick={() => void handleRefreshAccess()}
                className="sketch-btn flex-1 py-2 rounded-2xl bg-[#BAE6FD] font-display font-bold text-xs flex items-center justify-center gap-1"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${checkingAccess ? 'animate-spin' : ''}`}
                />
                <span>Check Approval</span>
              </button>
              <button
                type="button"
                onClick={() => setRequestItem(null)}
                className="sketch-btn flex-1 py-2 rounded-2xl bg-white font-display font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
};
