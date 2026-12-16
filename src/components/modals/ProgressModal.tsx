import React from 'react';
import { User } from 'firebase/auth';
import {
  Calendar,
  Cloud,
  Lightbulb,
  LogOut,
  Play,
  RefreshCw,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { ModalShell } from './ModalShell';
import { GameProgress } from '../../types/game';
import { MAX_LEVELS } from '../../utils/progressManager';
import { soundEngine } from '../../utils/sound';
import { t } from '../../utils/i18n';

interface ProgressModalProps {
  progress: GameProgress;
  authUser: User | null;
  isAdmin?: boolean;
  authPromptSubtitle?: string;
  authBusy: boolean;
  syncBusy: boolean;
  syncError: string | null;
  lastSyncedAt: number | null;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
  onOpenAdmin?: () => void;
  onContinueLevel: (level: number) => void;
  onClose: () => void;
}

const GoogleGIcon: React.FC = () => (
  <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0">
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5.04c1.64 0 3.12.56 4.28 1.66l3.2-3.2C17.53 1.69 14.96.6 12 .6 7.36.6 3.36 3.26 1.42 7.14l3.74 2.9C6.06 7.16 8.78 5.04 12 5.04z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.46c-.28 1.48-1.12 2.74-2.38 3.58l3.7 2.87c2.16-1.99 3.71-4.93 3.71-8.69z"
      />
      <path
        fill="#FBBC05"
        d="M5.16 14.96A7.01 7.01 0 0 1 4.78 12c0-1.03.18-2.02.38-2.96L1.42 6.14A11.39 11.39 0 0 0 .6 12c0 1.84.44 3.58 1.22 5.14l3.34-2.18z"
      />
      <path
        fill="#34A853"
        d="M12 23.4c3.24 0 5.96-1.07 7.95-2.9l-3.7-2.87c-1.07.72-2.44 1.15-4.25 1.15-3.22 0-5.94-2.12-6.84-5l-3.74 2.9C3.36 20.74 7.36 23.4 12 23.4z"
      />
    </svg>
  </span>
);

export const ProgressModal: React.FC<ProgressModalProps> = ({
  progress,
  authUser,
  isAdmin,
  authPromptSubtitle,
  authBusy,
  syncBusy,
  syncError,
  lastSyncedAt,
  onSignInGoogle,
  onSignOut,
  onSyncNow,
  onOpenAdmin,
  onContinueLevel,
  onClose,
}) => {
  const strings = t(progress.settings.language);
  const completedCount = progress.completedLevels.length;
  const pct = Math.min(100, Math.round((completedCount / MAX_LEVELS) * 100));

  // Unauthenticated view matching the "Save Your Progress" reference image
  if (!authUser) {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-5"
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[355px] rounded-[36px] bg-white border-[3.5px] border-[#1E1B18] shadow-[0_7px_0_#1E1B18] px-6 py-10 flex flex-col items-center text-center animate-pop-in"
        >
          {/* Red circular X button on the top-right corner */}
          <button
            type="button"
            aria-label="Close"
            onClick={() => {
              soundEngine.playTap();
              onClose();
            }}
            className="sketch-btn absolute -top-2.5 -right-2 w-10 h-10 rounded-full bg-[#DC2626] flex items-center justify-center"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                d="M 5 5 L 19 19 M 19 5 L 5 19"
                stroke="#1E1B18"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <h2 className="font-display font-bold text-[26px] text-[#7CB518] leading-tight">
            Save Your Progress
          </h2>

          <p className="font-hand font-bold text-lg text-[#1E1B18] mt-3 mb-9">
            {authPromptSubtitle || 'Sign in to back up your progress'}
          </p>

          <button
            type="button"
            disabled={authBusy}
            onClick={() => {
              soundEngine.playTap();
              onSignInGoogle();
            }}
            className="sketch-btn w-full max-w-[270px] py-2.5 px-5 rounded-full bg-[#FDBA74] hover:bg-[#FB923C] disabled:opacity-65 flex items-center justify-center gap-3.5"
          >
            <GoogleGIcon />
            <span className="font-hand font-bold text-lg text-[#1E1B18]">
              {authBusy ? 'Signing in...' : 'Sign in with Google'}
            </span>
          </button>

          {syncError && (
            <p className="font-hand text-sm text-[#DC2626] mt-4 leading-snug">
              {syncError}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Signed-in Cloud Save & Progress view
  return (
    <ModalShell title={strings.progressTitle} accentColor="#FED7AA" onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        {/* Connected Google Account Card */}
        <div className="p-3 rounded-2xl bg-[#ECFDF5] border-[2.5px] border-[#1E1B18] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {authUser.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={authUser.displayName || 'Player'}
                className="w-10 h-10 rounded-full border-2 border-[#1E1B18] shrink-0 object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#86EFAC] border-2 border-[#1E1B18] flex items-center justify-center shrink-0">
                <Cloud className="w-5 h-5 text-[#1E1B18]" />
              </div>
            )}
            <div className="min-w-0">
              <div className="font-display font-bold text-sm text-[#1E1B18] truncate">
                {authUser.displayName || 'Google Player'}
              </div>
              <div className="font-hand text-xs text-slate-600 truncate">
                {authUser.email}
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Sign out"
            onClick={() => {
              soundEngine.playTap();
              onSignOut();
            }}
            className="sketch-btn px-2.5 py-1.5 rounded-xl bg-white flex items-center gap-1 font-display font-bold text-xs shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>

        {isAdmin && onOpenAdmin && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onClose();
              onOpenAdmin();
            }}
            className="sketch-btn w-full py-2.5 rounded-2xl bg-[#FDE047] flex items-center justify-center gap-2 font-display font-bold text-sm"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Open Admin Panel (Grant VIP &amp; Shop)</span>
          </button>
        )}

        {/* Notebook Completion Bar */}
        <div className="p-3.5 rounded-2xl bg-[#FFF7ED] border-[2.5px] border-[#1E1B18]">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-display font-bold text-sm">Notebook Completion</span>
            <span className="font-display font-bold text-sm tabular-nums">
              {completedCount} / {MAX_LEVELS} ({pct}%)
            </span>
          </div>
          <div className="w-full h-3.5 rounded-full bg-white border-2 border-[#1E1B18] overflow-hidden">
            <div
              className="h-full bg-[#4ADE80] transition-all"
              style={{ width: `${Math.max(3, pct)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-2xl bg-white border-[2.5px] border-[#1E1B18]">
            <Trophy className="w-5 h-5 mx-auto text-amber-500 mb-1" />
            <div className="font-display font-bold text-lg tabular-nums">
              {progress.highestUnlockedLevel}
            </div>
            <div className="font-hand text-xs text-slate-600">Unlocked</div>
          </div>

          <div className="p-2.5 rounded-2xl bg-white border-[2.5px] border-[#1E1B18]">
            <Calendar className="w-5 h-5 mx-auto text-purple-600 mb-1" />
            <div className="font-display font-bold text-lg tabular-nums">
              {progress.daily.completedDates.length}
            </div>
            <div className="font-hand text-xs text-slate-600">Dailies</div>
          </div>

          <div className="p-2.5 rounded-2xl bg-white border-[2.5px] border-[#1E1B18]">
            <Lightbulb className="w-5 h-5 mx-auto fill-[#F59E0B] mb-1" />
            <div className="font-display font-bold text-lg tabular-nums">
              {progress.lightbulbs}
            </div>
            <div className="font-hand text-xs text-slate-600">Bulbs</div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <span className="font-hand text-xs text-slate-600">
            {syncBusy
              ? 'Backing up to Firebase...'
              : lastSyncedAt
              ? `Cloud backed up (${new Date(lastSyncedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })})`
              : 'Cloud backup enabled'}
          </span>
          <button
            type="button"
            disabled={syncBusy}
            onClick={() => {
              soundEngine.playTap();
              onSyncNow();
            }}
            className="sketch-btn px-3 py-1 rounded-xl bg-[#BAE6FD] disabled:opacity-60 flex items-center gap-1 font-display font-bold text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncBusy ? 'animate-spin' : ''}`} />
            <span>Back Up Now</span>
          </button>
        </div>

        {syncError && (
          <p className="font-hand text-xs text-center text-[#DC2626]">{syncError}</p>
        )}

        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            onClose();
            onContinueLevel(progress.highestUnlockedLevel);
          }}
          className="sketch-btn w-full py-3 rounded-2xl bg-[#4ADE80] flex items-center justify-center gap-2 font-display font-bold text-base"
        >
          <Play className="w-5 h-5 fill-[#1E1B18]" />
          <span>Continue Level {progress.highestUnlockedLevel}</span>
        </button>
      </div>
    </ModalShell>
  );
};
