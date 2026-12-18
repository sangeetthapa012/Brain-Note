import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Copy, RefreshCw, Send } from 'lucide-react';
import { soundEngine } from '../../utils/sound';
import { BrainMascot } from '../BrainMascot';
import { submitPurchaseRequest } from '../../utils/cloudSave';
import { RefreshGrantsResult } from '../../types/game';

interface VipModalProps {
  isVip: boolean;
  authUser: User | null;
  onRequireLogin: () => void;
  onCheckApproval: () => Promise<RefreshGrantsResult>;
  onClose: () => void;
}

const HandBulbSmallSvg: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 64 64" className="shrink-0">
    <path
      d="M 22 42 C 13 35, 11 22, 18 14 C 25 6, 39 6, 46 14 C 53 22, 51 35, 42 42 L 40 48 L 24 48 Z"
      fill="#FDE047"
      stroke="#1E1B18"
      strokeWidth="3.8"
      strokeLinejoin="round"
    />
    <rect x="25" y="48" width="14" height="9" rx="3" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="3.2" />
    <path d="M 27 28 Q 32 20 37 28" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

const FiftyPercentBadge: React.FC = () => (
  <span className="absolute -top-1.5 -left-2 px-1 py-0.5 rounded-full bg-[#DC2626] border-[1.8px] border-[#1E1B18] text-white font-display font-bold text-[8px] leading-none -rotate-12 shadow-[0_1px_0_#1E1B18]">
    50%
  </span>
);

const DailyLevelsIconSvg: React.FC = () => (
  <div className="relative w-10 h-10 rounded-full bg-[#D8B4FE] border-[2.5px] border-[#1E1B18] flex items-center justify-center shrink-0">
    <svg width="24" height="24" viewBox="0 0 40 40" className="-rotate-6">
      <rect x="7" y="7" width="26" height="27" rx="3" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="2.5" />
      <path d="M 7 10 Q 7 7 10 7 L 30 7 Q 33 7 33 10 L 33 14 L 7 14 Z" fill="#DC2626" stroke="#1E1B18" strokeWidth="2" />
      <text x="20" y="29" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1E1B18">
        8
      </text>
    </svg>
    <svg width="16" height="16" viewBox="0 0 24 24" className="absolute -top-2 -left-1.5 -rotate-12">
      <path d="M 7 10 V 6 A 4 4 0 0 1 15 6" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="4" y="10" width="13" height="10" rx="2" fill="#86EFAC" stroke="#1E1B18" strokeWidth="2" />
    </svg>
  </div>
);

const RemoveAdsIconSvg: React.FC = () => (
  <div className="relative w-10 h-10 rounded-full bg-[#E2E8F0] border-[2.5px] border-[#1E1B18] flex items-center justify-center shrink-0">
    <svg width="32" height="32" viewBox="0 0 80 80">
      <line x1="30" y1="18" x2="22" y2="8" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
      <line x1="48" y1="18" x2="56" y2="8" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
      <rect x="16" y="18" width="48" height="38" rx="6" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="4" />
      <rect x="22" y="24" width="28" height="26" rx="3" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="3" />
      <polygon points="32,31 44,37 32,43" fill="#EF4444" stroke="#1E1B18" strokeWidth="2" />
      <circle cx="40" cy="40" r="28" fill="none" stroke="#DC2626" strokeWidth="6" />
      <line x1="20" y1="20" x2="60" y2="60" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
    </svg>
  </div>
);

const DoubleGiftIconSvg: React.FC = () => (
  <div className="w-10 h-10 flex items-center justify-center shrink-0">
    <svg width="36" height="36" viewBox="0 0 48 48" className="-rotate-6">
      <path d="M 16 14 C 12 7, 22 6, 24 14" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M 32 14 C 36 7, 26 6, 24 14" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
      <rect x="8" y="14" width="32" height="8" rx="2" fill="#FDBA74" stroke="#1E1B18" strokeWidth="2.5" />
      <rect x="10" y="22" width="28" height="20" rx="2" fill="#FB923C" stroke="#1E1B18" strokeWidth="2.5" />
      <rect x="21" y="14" width="6" height="28" fill="#1E1B18" opacity="0.85" />
    </svg>
  </div>
);

const CheaperHintsIconSvg: React.FC = () => (
  <div className="relative w-10 h-10 rounded-full bg-[#BAE6FD] border-[2.5px] border-[#1E1B18] flex items-center justify-center shrink-0">
    <FiftyPercentBadge />
    <svg width="24" height="24" viewBox="0 0 32 32">
      <circle cx="14" cy="14" r="7" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="3" />
      <line x1="19" y1="19" x2="26" y2="26" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  </div>
);

const CheaperSkipsIconSvg: React.FC = () => (
  <div className="relative w-10 h-10 rounded-full bg-[#FDA4AF] border-[2.5px] border-[#1E1B18] flex items-center justify-center shrink-0">
    <FiftyPercentBadge />
    <svg width="22" height="22" viewBox="0 0 32 32">
      <polygon points="6,8 16,16 6,24" fill="#1E1B18" stroke="#1E1B18" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="16,8 26,16 16,24" fill="#1E1B18" stroke="#1E1B18" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  </div>
);

const CrownSvg: React.FC = () => (
  <svg width="56" height="44" viewBox="0 0 64 50" className="rotate-12 drop-shadow-[0_2px_0_#1E1B18]">
    <polygon
      points="8,40 6,14 22,25 32,8 42,25 58,14 54,40"
      fill="#FACC15"
      stroke="#1E1B18"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <circle cx="6" cy="12" r="3" fill="#FACC15" stroke="#1E1B18" strokeWidth="2" />
    <circle cx="32" cy="7" r="3.5" fill="#FACC15" stroke="#1E1B18" strokeWidth="2" />
    <circle cx="58" cy="12" r="3" fill="#FACC15" stroke="#1E1B18" strokeWidth="2" />
  </svg>
);

export const VipModal: React.FC<VipModalProps> = ({
  isVip,
  authUser,
  onRequireLogin,
  onCheckApproval,
  onClose,
}) => {
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);
  const [showRequestPanel, setShowRequestPanel] = useState(false);
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [requestNotice, setRequestNotice] = useState<string | null>(null);

  const handleCtaClick = () => {
    soundEngine.playTap();
    if (!authUser) {
      onRequireLogin();
      return;
    }
    setShowRequestPanel(true);
  };

  const handleSendVipRequest = async () => {
    if (!authUser) return;
    setSending(true);
    setRequestNotice(null);
    try {
      await submitPurchaseRequest(authUser, {
        id: 'vip_membership',
        title: 'VIP Membership',
        priceLabel: 'USD 3.99 / week',
        bulbs: 100,
        unlockVip: true,
        removeAds: true,
      });
      soundEngine.playCoin();
      setRequestNotice('VIP request sent! An admin can approve access using your Gmail ID.');
    } catch (err) {
      setRequestNotice(err instanceof Error ? err.message : 'Could not send VIP request.');
    } finally {
      setSending(false);
    }
  };

  const handleRefreshAccess = async () => {
    setChecking(true);
    setRequestNotice(null);
    try {
      const res = await onCheckApproval();
      if (res.vipApproved) {
        setRequestNotice('VIP access approved and activated!');
      } else if (res.newlyAddedBulbs > 0 || res.adsRemovedApproved) {
        setRequestNotice(
          'Bonus rewards synced to your account, while VIP is still pending admin approval.'
        );
      } else {
        setRequestNotice('Still pending admin approval for your Gmail ID.');
      }
    } catch (err) {
      setRequestNotice(
        err instanceof Error ? err.message : 'Could not check admin approval right now.'
      );
    } finally {
      setChecking(false);
    }
  };

  const handleCopyEmail = async () => {
    if (!authUser?.email) return;
    try {
      await navigator.clipboard?.writeText(authUser.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-2 sm:p-4">
      <div
        className="relative w-full max-w-[430px] h-[min(94dvh,840px)] min-h-[600px] rounded-[22px] border-[3px] border-[#1E1B18] shadow-2xl overflow-hidden flex flex-col animate-pop-in"
        style={{
          background: 'linear-gradient(180deg, #FEF9C3 0%, #FEF08A 42%, #FDE047 100%)',
        }}
      >
        {/* Soft crossing spotlight beams from top left & top right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 w-full h-[300px] opacity-55"
        >
          <polygon points="0,0 135,0 320,250 180,290" fill="#FFFBEB" />
          <polygon points="400,0 265,0 80,250 220,290" fill="#FFFBEB" />
        </svg>

        {/* Top-left red circular X close button */}
        <button
          type="button"
          aria-label="Close VIP"
          onClick={() => {
            soundEngine.playTap();
            onClose();
          }}
          className="sketch-btn absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-[#DC2626] flex items-center justify-center"
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path d="M 5 5 L 19 19 M 19 5 L 5 19" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* Main Scrollable VIP Content */}
        <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar px-5 pt-7 pb-4 flex flex-col items-center justify-between">
          <div className="flex flex-col items-center w-full">
            <div className="mt-1 mb-1">
              <BrainMascot mood="cool" size={104} />
            </div>

            <h2 className="font-display font-bold text-[28px] tracking-wide text-[#1E1B18] text-center leading-tight">
              BECOME A VIP!
            </h2>

            <div className="flex items-center justify-center gap-2.5 mt-2">
              <span className="font-hand text-2xl font-bold text-[#1E1B18]">GET</span>
              <div className="px-3.5 py-0.5 rounded-2xl bg-white border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] flex items-center gap-1.5">
                <span className="font-hand font-bold text-2xl text-[#1E1B18]">100</span>
                <HandBulbSmallSvg />
              </div>
              <span className="font-hand text-2xl font-bold text-[#1E1B18]">AND...</span>
            </div>

            {/* 5 VIP Benefits */}
            <div className="mt-4 flex flex-col gap-2.5 w-full max-w-[270px]">
              <div className="flex items-center gap-3.5">
                <DailyLevelsIconSvg />
                <span className="font-display font-bold text-lg text-[#1E1B18] leading-tight">
                  daily levels
                </span>
              </div>
              <div className="flex items-center gap-3.5">
                <RemoveAdsIconSvg />
                <span className="font-display font-bold text-lg text-[#1E1B18] leading-tight">
                  remove ads
                </span>
              </div>
              <div className="flex items-center gap-3.5">
                <DoubleGiftIconSvg />
                <span className="font-display font-bold text-lg text-[#1E1B18] leading-tight">
                  double daily gifts
                </span>
              </div>
              <div className="flex items-center gap-3.5">
                <CheaperHintsIconSvg />
                <span className="font-display font-bold text-lg text-[#1E1B18] leading-tight">
                  cheaper hints
                </span>
              </div>
              <div className="flex items-center gap-3.5">
                <CheaperSkipsIconSvg />
                <span className="font-display font-bold text-lg text-[#1E1B18] leading-tight">
                  cheaper skips
                </span>
              </div>
            </div>

            {/* Try For Free CTA Pill + Crown */}
            <div className="relative w-full max-w-[300px] mt-5">
              <button
                type="button"
                disabled={isVip}
                onClick={handleCtaClick}
                className="sketch-btn w-full py-2.5 px-5 rounded-[999px] bg-[#FB923C] hover:bg-[#FDBA74] disabled:bg-[#4ADE80] border-[3px] border-[#1E1B18] flex flex-col items-center justify-center text-center"
              >
                {isVip ? (
                  <span className="font-display font-bold text-xl text-[#1E1B18] py-2">
                    VIP MEMBERSHIP ACTIVE!
                  </span>
                ) : (
                  <>
                    <span className="font-display font-bold text-lg text-[#1E1B18] leading-tight">
                      Try For Free!
                    </span>
                    <span className="font-display font-bold text-base text-[#1E1B18] leading-tight">
                      3 days for free then
                    </span>
                    <span className="font-display font-bold text-base text-[#1E1B18] leading-tight">
                      USD 3.99 per week
                    </span>
                  </>
                )}
              </button>

              <div className="pointer-events-none absolute -top-5 -right-3">
                <CrownSvg />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col items-center gap-2.5 px-1">
            <p className="font-hand text-[11.5px] leading-[1.28] text-[#1E1B18]/85 text-left">
              VIP membership is activated by Admin approval using your verified Gmail account.
              Sign in with Google and share your Gmail ID with the Admin or submit a request
              to unlock VIP perks and lightbulb bundles.
            </p>

            <div className="flex items-center justify-center gap-6 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setLegalDoc('privacy');
                }}
                className="font-display font-bold text-xs tracking-wide text-[#1D4ED8] hover:underline"
              >
                PRIVACY POLICY
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setLegalDoc('terms');
                }}
                className="font-display font-bold text-xs tracking-wide text-[#1D4ED8] hover:underline"
              >
                TERMS OF USE
              </button>
            </div>
          </div>
        </div>

        {/* Admin Approval Request Dialog for Logged-in Users */}
        {showRequestPanel && authUser && !isVip && (
          <div
            className="absolute inset-0 z-30 bg-black/45 flex items-center justify-center p-5"
            onClick={() => setShowRequestPanel(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[335px] rounded-3xl bg-[#FFFDF7] border-[3px] border-[#1E1B18] p-4 shadow-[0_6px_0_#1E1B18] flex flex-col gap-3 text-center"
            >
              <h3 className="font-display font-bold text-lg text-[#1E1B18]">
                ADMIN VIP APPROVAL
              </h3>
              <p className="font-hand text-sm text-slate-700 leading-snug">
                VIP cannot be unlocked for free. Share your Gmail ID with the Admin or send an
                access request below.
              </p>

              <div className="p-2.5 rounded-xl bg-[#FEF9C3] border-2 border-[#1E1B18] flex items-center justify-between gap-2">
                <span className="font-display font-bold text-xs truncate">
                  {authUser.email}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="px-2 py-1 rounded-lg bg-white border border-[#1E1B18] font-display font-bold text-[10px] flex items-center gap-1 shrink-0"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {requestNotice && (
                <p className="font-hand text-xs font-bold text-emerald-800 bg-[#DCFCE7] border border-[#1E1B18] rounded-xl px-2.5 py-1.5">
                  {requestNotice}
                </p>
              )}

              <button
                type="button"
                disabled={sending}
                onClick={() => void handleSendVipRequest()}
                className="sketch-btn w-full py-2.5 rounded-2xl bg-[#FB923C] font-display font-bold text-sm flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>{sending ? 'Sending...' : 'Request VIP from Admin'}</span>
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={checking}
                  onClick={() => void handleRefreshAccess()}
                  className="sketch-btn flex-1 py-2 rounded-xl bg-[#BAE6FD] font-display font-bold text-xs flex items-center justify-center gap-1"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
                  <span>Check Approval</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowRequestPanel(false)}
                  className="sketch-btn flex-1 py-2 rounded-xl bg-white font-display font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lightweight inline Privacy / Terms viewer */}
        {legalDoc && (
          <div
            className="absolute inset-0 z-30 bg-black/45 flex items-center justify-center p-5"
            onClick={() => setLegalDoc(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[330px] rounded-2xl bg-[#FFFDF7] border-[3px] border-[#1E1B18] p-4 shadow-[0_6px_0_#1E1B18]"
            >
              <h3 className="font-display font-bold text-lg text-[#1E1B18] mb-2">
                {legalDoc === 'privacy' ? 'PRIVACY POLICY' : 'TERMS OF USE'}
              </h3>
              <p className="font-hand text-sm text-slate-700 leading-snug mb-3">
                {legalDoc === 'privacy'
                  ? 'Your puzzle progress and verified Gmail account are stored in Firebase strictly for cloud backup and admin-approved entitlements.'
                  : 'VIP and Shop packs are granted by the Admin based on your verified Gmail account.'}
              </p>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                className="sketch-btn w-full py-2 rounded-xl bg-[#FDE047] font-display font-bold text-sm"
              >
                CLOSE
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
