import React, { useState } from 'react';
import { MoreHorizontal, Settings } from 'lucide-react';
import { GameProgress } from '../types/game';
import { BottomControlPanel } from './BottomControlPanel';
import { t } from '../utils/i18n';
import { soundEngine } from '../utils/sound';
import { getDailyAvailability } from '../utils/progressManager';

interface RateScreenProps {
  progress: GameProgress;
  isSignedIn?: boolean;
  onOpenSettings: () => void;
  onOpenOptions: () => void;
  onOpenCurrency: () => void;
  onOpenHint: () => void;
  onOpenDaily: () => void;
  onOpenVideoReward: () => void;
  onSkipToLevel4: () => void;
  onSubmitRating: (stars: number) => void;
}

const HandBulbSvg: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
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

const SketchStarSvg: React.FC<{ filled: boolean }> = ({ filled }) => (
  <svg width="48" height="48" viewBox="0 0 48 48" className="transition-transform active:scale-90">
    <path
      d="M 24 4 L 29.6 16.2 L 43 17.8 L 33 27 L 35.8 40.2 L 24 33.6 L 12.2 40.2 L 15 27 L 5 17.8 L 18.4 16.2 Z"
      fill={filled ? '#FDE047' : '#FFFFFF'}
      stroke="#1E1B18"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  </svg>
);

export const RateScreen: React.FC<RateScreenProps> = ({
  progress,
  isSignedIn = false,
  onOpenSettings,
  onOpenOptions,
  onOpenCurrency,
  onOpenHint,
  onOpenDaily,
  onOpenVideoReward,
  onSkipToLevel4,
  onSubmitRating,
}) => {
  const strings = t(progress.settings.language);
  const [stars, setStars] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [promptTap, setPromptTap] = useState(false);

  const dailyAvailable = getDailyAvailability(progress.daily, isSignedIn).isNewDayUnlocked;

  const handleSubmit = () => {
    if (submitted) return;
    if (stars < 1) {
      soundEngine.playError();
      setPromptTap(true);
      window.setTimeout(() => setPromptTap(false), 1200);
      return;
    }

    soundEngine.playSuccess();
    setSubmitted(true);
    window.setTimeout(() => {
      onSubmitRating(stars);
    }, 900);
  };

  const mailtoHref = `mailto:thapasangeet2@gmail.com?subject=${encodeURIComponent(
    `BrainNote App Rating: ${stars || 5}/5 Stars`
  )}&body=${encodeURIComponent(
    `I rated BrainNote: Sketchbook Quiz ${stars || 5} out of 5 stars after Level 3!`
  )}`;

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden">
      {/* Top Header matching the reference video */}
      <header className="shrink-0 flex items-center justify-between gap-2 px-4 pt-2 pb-1.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label={strings.settings}
            onClick={() => {
              soundEngine.playTap();
              onOpenSettings();
            }}
            className="sketch-btn w-10 h-10 rounded-full bg-[#FDE047] flex items-center justify-center"
          >
            <Settings className="w-5 h-5 fill-[#1E1B18] text-[#1E1B18] stroke-[2]" />
          </button>
          <button
            type="button"
            aria-label={strings.options}
            onClick={() => {
              soundEngine.playTap();
              onOpenOptions();
            }}
            className="sketch-btn w-10 h-10 rounded-full bg-[#FDE047] flex items-center justify-center"
          >
            <MoreHorizontal className="w-5 h-5 text-[#1E1B18] stroke-[3]" />
          </button>
        </div>

        <h2 className="font-display font-bold text-2xl tracking-wide text-[#1E1B18]">
          {strings.rateTitle}
        </h2>

        <button
          type="button"
          aria-label="Lightbulb Counter"
          onClick={() => {
            soundEngine.playTap();
            onOpenCurrency();
          }}
          className="relative h-9 pl-4 pr-8 rounded-full bg-white border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] flex items-center justify-center"
        >
          <span className="font-display font-bold text-lg tabular-nums text-[#1E1B18]">
            {progress.lightbulbs}
          </span>
          <span className="absolute -right-2.5 -top-1">
            <HandBulbSvg className="w-9 h-9" />
          </span>
        </button>
      </header>

      {/* Center Notebook Rating Body matching reference video */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 text-center gap-6">
        <h3 className="font-hand text-[26px] leading-snug text-[#1E1B18]">
          {strings.rateQuestion}
        </h3>

        <p className="font-hand text-[22px] leading-snug text-[#1E1B18]/90">
          Thanks for supporting our game!
        </p>

        {/* 5 Stars Row with Green Checkmark Overlay upon Submit */}
        <div className="relative flex items-center justify-center gap-2 py-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`Rate ${n} stars`}
              disabled={submitted}
              onClick={() => {
                soundEngine.playPop();
                setStars(n);
              }}
              className={`cursor-pointer transition-transform ${
                promptTap ? 'animate-shake' : 'hover:scale-110'
              }`}
            >
              <SketchStarSvg filled={n <= stars} />
            </button>
          ))}

          {submitted && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center animate-pop-in">
              <svg width="86" height="86" viewBox="0 0 80 80">
                <path
                  d="M 16 42 L 33 59 L 65 21"
                  fill="none"
                  stroke="#4ADE80"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 16 42 L 33 59 L 65 21"
                  fill="none"
                  stroke="#1E1B18"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Hand-drawn white SUBMIT pill button */}
        <button
          type="button"
          disabled={submitted}
          onClick={handleSubmit}
          className="sketch-btn px-9 py-2 rounded-[999px] bg-white hover:bg-[#FEF08A] font-display font-bold text-2xl tracking-wide text-[#1E1B18]"
        >
          {strings.submit}
        </button>

        <a
          href={mailtoHref}
          className="font-hand text-xs text-slate-500 underline hover:text-[#1E1B18]"
        >
          Send directly to thapasangeet2@gmail.com
        </a>
      </div>

      {/* Bottom Game Control Panel */}
      <BottomControlPanel
        language={progress.settings.language}
        dailyAvailable={dailyAvailable}
        onHint={onOpenHint}
        onDaily={onOpenDaily}
        onVideoReward={onOpenVideoReward}
        onSkip={onSkipToLevel4}
      />
    </div>
  );
};
