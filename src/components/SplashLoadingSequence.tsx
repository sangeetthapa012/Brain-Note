import React, { useCallback, useEffect, useRef, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import {
  hasCompletedFirstOnlineSetup,
  markFirstOnlineSetupDone,
  measureNetworkSpeed,
  NetworkSpeedProfile,
} from '../utils/networkSpeed';

interface SplashLoadingSequenceProps {
  /** Signals when initial app auth/storage hydration is settled */
  appReady: boolean;
  onComplete: () => void;
}

type SplashPhase = 'STUDIO_IN' | 'STUDIO_HOLD' | 'WHITE_GAP' | 'GAME_LOAD' | 'FADE_OUT';

const STUDIO_LOGO_IMG = '/assets/aistudio/IMG_20261216_215523_370cafa5.jpg';

/**
 * Hand-drawn split brain + doodles illustration for the Square Notebook Splash Card.
 */
const BrainSketchCardSvg: React.FC = () => (
  <svg viewBox="0 0 280 230" className="w-[88%] h-[88%]" aria-hidden="true">
    {/* LEFT HALF: Detailed Pink Hand-Drawn Brain */}
    <g stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M 136 42
           C 118 28, 88 34, 77 52
           C 61 54, 48 70, 52 88
           C 39 98, 39 124, 52 136
           C 46 154, 58 175, 78 176
           C 84 190, 108 194, 120 184
           C 127 191, 134 194, 136 186
           Z"
        fill="#F4A4B8"
      />
      {/* Brain stem / bottom fold */}
      <path
        d="M 118 184 C 122 199, 132 203, 136 196 L 136 184"
        fill="#EC8AA4"
      />
      {/* Sulci / Gyri doodle lines */}
      <path d="M 118 46 C 102 52, 99 68, 112 74" fill="none" strokeWidth="2.3" />
      <path d="M 85 56 C 82 70, 93 78, 86 92" fill="none" strokeWidth="2.3" />
      <path d="M 62 84 C 74 82, 82 95, 72 106" fill="none" strokeWidth="2.3" />
      <path d="M 128 70 C 110 74, 106 92, 122 98" fill="none" strokeWidth="2.3" />
      <path d="M 96 98 C 110 102, 108 122, 92 124" fill="none" strokeWidth="2.3" />
      <path d="M 56 122 C 70 116, 82 128, 72 140" fill="none" strokeWidth="2.3" />
      <path d="M 126 114 C 112 118, 110 138, 125 142" fill="none" strokeWidth="2.3" />
      <path d="M 80 144 C 95 138, 105 154, 92 166" fill="none" strokeWidth="2.3" />
      <path d="M 124 156 C 110 158, 106 172, 118 178" fill="none" strokeWidth="2.3" />
    </g>

    {/* RIGHT HALF: Creative Quiz Doodles */}
    {/* Top curved red arrow */}
    <g stroke="#1E1B18" strokeWidth="2.2" strokeLinejoin="round">
      <path
        d="M 148 56 Q 168 38 190 48 L 194 42 L 204 56 L 185 59 L 188 53 Q 168 46 151 62 Z"
        fill="#EF4444"
      />
    </g>

    {/* Interlocking light-blue gears */}
    <g transform="translate(178, 76)" stroke="#1E1B18" strokeWidth="2">
      <circle cx="0" cy="0" r="10" fill="#93C5FD" />
      <circle cx="0" cy="0" r="4" fill="#FFFDF7" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <rect
          key={deg}
          x="-2.2"
          y="-13.5"
          width="4.4"
          height="4"
          rx="0.8"
          fill="#93C5FD"
          transform={`rotate(${deg})`}
        />
      ))}
    </g>
    <g transform="translate(198, 92)" stroke="#1E1B18" strokeWidth="1.8">
      <circle cx="0" cy="0" r="7.5" fill="#BFDBFE" />
      <circle cx="0" cy="0" r="2.8" fill="#FFFDF7" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <rect
          key={deg}
          x="-1.8"
          y="-10.5"
          width="3.6"
          height="3.2"
          rx="0.6"
          fill="#BFDBFE"
          transform={`rotate(${deg})`}
        />
      ))}
    </g>

    {/* Lightbulb doodle on top right */}
    <g transform="translate(230, 82)" stroke="#1E1B18" strokeWidth="2.2" strokeLinecap="round">
      <line x1="0" y1="-22" x2="0" y2="-27" />
      <line x1="-14" y1="-16" x2="-18" y2="-20" />
      <line x1="14" y1="-16" x2="18" y2="-20" />
      <line x1="-19" y1="-4" x2="-24" y2="-4" />
      <line x1="19" y1="-4" x2="24" y2="-4" />
      <path
        d="M -10 5 C -14 0, -13 -13, 0 -15 C 13 -13, 14 0, 10 5 L 6 11 L -6 11 Z"
        fill="#FDE047"
      />
      <rect x="-5" y="11" width="10" height="5" rx="1.5" fill="#CBD5E1" />
      <path d="M -4 -3 Q 0 -8 4 -3" fill="none" strokeWidth="1.8" />
    </g>

    {/* Friendly sketched robot */}
    <g transform="translate(166, 128)" stroke="#1E1B18" strokeWidth="2" strokeLinejoin="round">
      <line x1="0" y1="-22" x2="0" y2="-16" />
      <circle cx="0" cy="-24" r="2.2" fill="#FDE047" />
      <rect x="-12" y="-16" width="24" height="15" rx="3" fill="#E2E8F0" />
      <circle cx="-5" cy="-9" r="2.5" fill="#FFFFFF" />
      <circle cx="5" cy="-9" r="2.5" fill="#FFFFFF" />
      <circle cx="-5" cy="-9" r="1" fill="#1E1B18" />
      <circle cx="5" cy="-9" r="1" fill="#1E1B18" />
      <line x1="-5" y1="-4" x2="5" y2="-4" strokeWidth="1.6" />
      <rect x="-14" y="1" width="28" height="20" rx="3" fill="#CBD5E1" />
      <rect x="-8" y="6" width="16" height="8" rx="1.5" fill="#FFFFFF" />
      <line x1="-18" y1="6" x2="-14" y2="6" />
      <line x1="14" y1="6" x2="18" y2="6" />
      <line x1="-6" y1="21" x2="-6" y2="28" />
      <line x1="6" y1="21" x2="6" y2="28" />
    </g>

    {/* Tic-Tac-Toe Grid */}
    <g transform="translate(218, 134)" stroke="#1E1B18" strokeWidth="1.9" strokeLinecap="round">
      <line x1="-10" y1="-20" x2="-10" y2="20" />
      <line x1="10" y1="-20" x2="10" y2="20" />
      <line x1="-24" y1="-7" x2="24" y2="-7" />
      <line x1="-24" y1="7" x2="24" y2="7" />
      {/* O and X marks */}
      <circle cx="-17" cy="-14" r="4" fill="none" />
      <path d="M -3 -17 L 3 -11 M 3 -17 L -3 -11" />
      <circle cx="17" cy="-14" r="4" fill="none" />
      <circle cx="-17" cy="0" r="4" fill="none" />
      <path d="M -3 -3 L 3 3 M 3 -3 L -3 3" />
      <circle cx="-17" cy="14" r="4" fill="none" />
      <path d="M -3 11 L 3 17 M 3 11 L -3 17" />
    </g>

    {/* Atom doodle */}
    <g transform="translate(162, 178)" stroke="#1E1B18" strokeWidth="1.5" fill="none">
      <ellipse cx="0" cy="0" rx="14" ry="5" transform="rotate(30)" />
      <ellipse cx="0" cy="0" rx="14" ry="5" transform="rotate(-30)" />
      <ellipse cx="0" cy="0" rx="14" ry="5" transform="rotate(90)" />
      <circle cx="0" cy="0" r="2.2" fill="#1E1B18" />
    </g>

    {/* A+ sketch */}
    <text
      x="222"
      y="182"
      fontSize="16"
      fontWeight="bold"
      fill="#1E1B18"
      className="font-display"
    >
      A+
    </text>

    {/* Bottom red arrow */}
    <g stroke="#1E1B18" strokeWidth="2.2" strokeLinejoin="round">
      <path
        d="M 192 178 Q 186 196 168 197 L 170 203 L 154 195 L 166 184 L 167 190 Q 180 189 185 174 Z"
        fill="#EF4444"
      />
    </g>
  </svg>
);

export const SplashLoadingSequence: React.FC<SplashLoadingSequenceProps> = ({
  appReady,
  onComplete,
}) => {
  const [phase, setPhase] = useState<SplashPhase>('STUDIO_IN');
  const [progress, setProgress] = useState(0);
  const [firstTimeOffline, setFirstTimeOffline] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const completedRef = useRef(false);
  const appReadyRef = useRef(appReady);
  appReadyRef.current = appReady;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const probeSettledRef = useRef(false);
  const firstTimeBlockedRef = useRef(false);
  const loadStartRef = useRef(0);

  const speedProfileRef = useRef<NetworkSpeedProfile>({
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    rttMs: 120,
    downlinkMbps: 8,
    tier: 'medium',
    studioDurationMs: 1200,
    gameLoadDurationMs: 1800,
  });

  const retryConnection = useCallback(async () => {
    setRetrying(true);
    const live = await measureNetworkSpeed();
    speedProfileRef.current = live;
    if (live.online) {
      markFirstOnlineSetupDone();
      firstTimeBlockedRef.current = false;
      probeSettledRef.current = true;
      loadStartRef.current = performance.now() - Math.round(live.gameLoadDurationMs * 0.28);
      setFirstTimeOffline(false);
    }
    setRetrying(false);
  }, []);

  useEffect(() => {
    const onOnline = () => {
      if (firstTimeBlockedRef.current) {
        void retryConnection();
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [retryConnection]);

  useEffect(() => {
    let cancelled = false;
    let studioTimer: number | undefined;
    let gapTimer: number | undefined;
    let rafId: number | undefined;
    const alreadyCachedOffline = hasCompletedFirstOnlineSetup();

    const finishSplash = () => {
      if (cancelled || completedRef.current) return;
      completedRef.current = true;
      setPhase('FADE_OUT');
      window.setTimeout(() => {
        if (!cancelled) onCompleteRef.current();
      }, 360);
    };

    const runSequence = async () => {
      requestAnimationFrame(() => {
        if (!cancelled) setPhase('STUDIO_HOLD');
      });

      const [profile] = await Promise.all([
        measureNetworkSpeed(),
        document.fonts?.ready ?? Promise.resolve(),
      ]);

      if (cancelled) return;
      speedProfileRef.current = profile;

      const remainingStudioHold = Math.max(450, profile.studioDurationMs - 250);
      studioTimer = window.setTimeout(() => {
        if (cancelled) return;
        setPhase('WHITE_GAP');

        gapTimer = window.setTimeout(() => {
          if (cancelled) return;
          setPhase('GAME_LOAD');

          loadStartRef.current = performance.now();
          let maxProgress = 0;

          void measureNetworkSpeed().then((liveProfile) => {
            if (cancelled) return;
            speedProfileRef.current = liveProfile;
            if (liveProfile.online) {
              markFirstOnlineSetupDone();
              firstTimeBlockedRef.current = false;
              probeSettledRef.current = true;
              setFirstTimeOffline(false);
            } else if (!alreadyCachedOffline) {
              firstTimeBlockedRef.current = true;
              setFirstTimeOffline(true);
            } else {
              // Returning offline user: cached assets allow full offline play
              probeSettledRef.current = true;
            }
          });

          const tick = (now: number) => {
            if (cancelled) return;
            const elapsed = Math.max(0, now - loadStartRef.current);
            const targetDuration = speedProfileRef.current.gameLoadDurationMs;
            const timeRatio = Math.min(1, elapsed / targetDuration);
            const eased = 1 - Math.pow(1 - timeRatio, 2.1);

            if (firstTimeBlockedRef.current) {
              maxProgress = Math.max(maxProgress, Math.min(38, Math.round(eased * 100)));
              setProgress(maxProgress);
              rafId = requestAnimationFrame(tick);
              return;
            }

            const ready =
              (probeSettledRef.current && (appReadyRef.current || !speedProfileRef.current.online)) ||
              (alreadyCachedOffline && elapsed > targetDuration + 1200) ||
              (speedProfileRef.current.online && elapsed > targetDuration + 1800);

            const cap = ready ? 100 : 88;
            const computed = Math.min(cap, Math.round(eased * 100));
            maxProgress = Math.max(maxProgress, computed);
            setProgress(maxProgress);

            if (maxProgress >= 100 && ready) {
              window.setTimeout(finishSplash, 140);
              return;
            }
            rafId = requestAnimationFrame(tick);
          };

          rafId = requestAnimationFrame(tick);
        }, 320);
      }, remainingStudioHold);
    };

    void runSequence();

    return () => {
      cancelled = true;
      if (studioTimer) window.clearTimeout(studioTimer);
      if (gapTimer) window.clearTimeout(gapTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const showGameLoad = phase === 'GAME_LOAD' || phase === 'FADE_OUT';

  return (
    <div
      aria-busy="true"
      aria-label="Loading BrainNote"
      className={`fixed inset-0 z-50 transition-opacity duration-350 ${
        phase === 'FADE_OUT' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Stage 1 & Transition: Full-screen studio backdrop + smaller centered NEXGEN studio logo */}
      {!showGameLoad && (
        <div
          className={`relative w-full h-full overflow-hidden flex items-center justify-center transition-colors duration-300 ${
            phase === 'WHITE_GAP' ? 'bg-white' : 'bg-[#1B1E21]'
          }`}
        >
          {/* Full-screen ambient studio backdrop covering 100% of viewport */}
          <img
            src={STUDIO_LOGO_IMG}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover object-center blur-3xl scale-125 brightness-90 select-none pointer-events-none transition-opacity duration-500 ${
              phase === 'STUDIO_HOLD' ? 'opacity-90' : 'opacity-0'
            }`}
          />

          {/* Centered, smaller crisp NEXGEN studio logo */}
          <img
            src={STUDIO_LOGO_IMG}
            alt="Nexgen Studio"
            referrerPolicy="no-referrer"
            className={`relative z-10 w-[72%] max-w-[290px] h-auto object-contain select-none [mask-image:radial-gradient(ellipse_96%_82%_at_54%_54%,black_74%,transparent_100%)] transition-all duration-500 ${
              phase === 'STUDIO_HOLD'
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-95'
            }`}
          />

          {/* Developer credit anchored at the bottom */}
          <p
            className={`absolute inset-x-0 bottom-8 sm:bottom-10 z-10 px-6 pb-[env(safe-area-inset-bottom)] font-display font-medium text-sm sm:text-base tracking-wide text-white/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] text-center select-none transition-opacity duration-500 ${
              phase === 'STUDIO_HOLD' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            Developed by Sangeet Thapa
          </p>
        </div>
      )}

      {/* Stage 2: Wooden Desk + Square Notebook Game Logo + Red Title + Lime Progress Bar */}
      {showGameLoad && (
        <div className="wood-desk-bg w-full h-full flex items-center justify-center p-4 animate-pop-in">
          <div className="w-full max-w-[410px] flex flex-col items-center justify-center gap-6">
            {/* Stacked Square Spiral Notebook Card */}
            <div className="relative w-[82%] max-w-[320px] aspect-square">
              {/* Tilted/offset paper stack layers underneath */}
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-[5px] translate-y-[7px] -rotate-[1.2deg] rounded-[10px] bg-[#E8E2D5] border-[2.5px] border-[#1E1B18]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-[2px] translate-y-[4px] rotate-[0.8deg] rounded-[10px] bg-[#F5F0E6] border-[2.5px] border-[#1E1B18]"
              />

              {/* Front White Spiral Card */}
              <div className="relative w-full h-full rounded-[10px] bg-[#FFFDF7] border-[3px] border-[#1E1B18] shadow-lg flex flex-col overflow-hidden">
                {/* Spiral punched holes along top */}
                <div className="h-7 shrink-0 flex items-center justify-around px-3 pt-1">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div key={idx} className="relative flex flex-col items-center">
                      <div className="w-3.5 h-3.5 rounded-full bg-[#C9A678] border-[2px] border-[#1E1B18]" />
                      <div className="w-1 h-2.5 -mt-5 rounded-full bg-[#57534E] border border-[#1E1B18]" />
                    </div>
                  ))}
                </div>

                {/* Brain + Quiz Doodles artwork */}
                <div className="flex-1 flex items-center justify-center p-2">
                  <BrainSketchCardSvg />
                </div>
              </div>
            </div>

            {/* Bold Red Comic Title matching reference video */}
            <svg viewBox="0 0 340 64" className="w-[82%] max-w-[310px] h-auto select-none" aria-label="BRAINNOTE">
              <text
                x="170"
                y="49"
                textAnchor="middle"
                className="font-display font-bold"
                fontSize="48"
                letterSpacing="2"
                fill="#1E1B18"
                transform="translate(0, 4)"
              >
                BRAINNOTE
              </text>
              <text
                x="170"
                y="49"
                textAnchor="middle"
                className="font-display font-bold"
                fontSize="48"
                letterSpacing="2"
                fill="#EF233C"
                stroke="#1E1B18"
                strokeWidth="6"
                paintOrder="stroke"
                strokeLinejoin="round"
              >
                BRAINNOTE
              </text>
            </svg>

            {/* Hand-Drawn Rounded Pill Loading Bar */}
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="w-[78%] max-w-[295px] h-7 rounded-full bg-white border-[3px] border-[#1E1B18] p-[3px] shadow-[0_3px_0_#1E1B18] overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-gradient-to-b from-[#BEF264] via-[#84CC16] to-[#65A30D] border-r-[2px] border-[#1E1B18]/40 transition-[width] duration-75 ease-out relative overflow-hidden"
                style={{ width: `${Math.max(progress, 4)}%` }}
              >
                <div className="absolute inset-x-1 top-[2px] h-[4px] rounded-full bg-white/45" />
              </div>
            </div>

            {/* First-time offline prompt */}
            {firstTimeOffline && (
              <div className="w-[88%] max-w-[330px] rounded-2xl bg-[#FFFDF7] border-[3px] border-[#1E1B18] shadow-[0_4px_0_#1E1B18] p-3.5 text-center flex flex-col items-center gap-2 animate-pop-in">
                <div className="flex items-center gap-2 font-display font-bold text-sm text-[#991B1B]">
                  <WifiOff className="w-4 h-4 shrink-0" />
                  <span>Connect to WiFi or Mobile Data</span>
                </div>
                <p className="font-hand text-sm text-slate-700 leading-snug">
                  First-time launch needs internet once to set up offline play.
                </p>
                <button
                  type="button"
                  disabled={retrying}
                  onClick={() => void retryConnection()}
                  className="sketch-btn px-5 py-1.5 rounded-xl bg-[#FDE047] font-display font-bold text-xs flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${retrying ? 'animate-spin' : ''}`} />
                  <span>{retrying ? 'Checking...' : 'Retry'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
