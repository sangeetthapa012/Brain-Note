import React from 'react';
import { Grid, Star, Lightbulb, BookmarkCheck, Calendar, ShieldCheck, Award } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { GameProgress } from '../../types/game';
import { t } from '../../utils/i18n';
import { soundEngine } from '../../utils/sound';

interface OptionsModalProps {
  progress: GameProgress;
  isAdmin: boolean;
  onGoLevels: () => void;
  onGoDaily: () => void;
  onOpenRate: () => void;
  onOpenCurrency: () => void;
  onOpenProgress: () => void;
  onOpenBadges: () => void;
  onOpenAdmin: () => void;
  onClose: () => void;
}

export const OptionsModal: React.FC<OptionsModalProps> = ({
  progress,
  isAdmin,
  onGoLevels,
  onGoDaily,
  onOpenRate,
  onOpenCurrency,
  onOpenProgress,
  onOpenBadges,
  onOpenAdmin,
  onClose,
}) => {
  const strings = t(progress.settings.language);

  return (
    <ModalShell title={strings.options} accentColor="#FDE68A" onClose={onClose}>
      <div className="flex flex-col gap-2.5">
        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onClose();
              onOpenAdmin();
            }}
            className="sketch-btn w-full px-4 py-3 rounded-2xl bg-[#FDE047] flex items-center gap-3 font-display font-bold text-base"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>Admin Panel (Grant VIP &amp; Shop)</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onClose();
            onGoLevels();
          }}
          className="sketch-btn w-full px-4 py-3 rounded-2xl bg-[#DCFCE7] flex items-center gap-3 font-display font-bold text-base"
        >
          <Grid className="w-5 h-5" />
          <span>Browse All 669 Levels</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onClose();
            onGoDaily();
          }}
          className="sketch-btn w-full px-4 py-3 rounded-2xl bg-[#E9D5FF] flex items-center gap-3 font-display font-bold text-base"
        >
          <Calendar className="w-5 h-5" />
          <span>Daily Challenges</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onClose();
            onOpenBadges();
          }}
          className="sketch-btn w-full px-4 py-3 rounded-2xl bg-[#FDE68A] flex items-center gap-3 font-display font-bold text-base"
        >
          <Award className="w-5 h-5" />
          <span>Badges &amp; Personal Stats</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onClose();
            onOpenProgress();
          }}
          className="sketch-btn w-full px-4 py-3 rounded-2xl bg-[#FED7AA] flex items-center gap-3 font-display font-bold text-base"
        >
          <BookmarkCheck className="w-5 h-5" />
          <span>Save &amp; Progress Summary</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onClose();
            onOpenCurrency();
          }}
          className="sketch-btn w-full px-4 py-3 rounded-2xl bg-[#FEF08A] flex items-center gap-3 font-display font-bold text-base"
        >
          <Lightbulb className="w-5 h-5 fill-[#F59E0B]" />
          <span>Lightbulb Bank & History</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onClose();
            onOpenRate();
          }}
          className="sketch-btn w-full px-4 py-3 rounded-2xl bg-[#BAE6FD] flex items-center gap-3 font-display font-bold text-base"
        >
          <Star className="w-5 h-5 fill-[#FACC15]" />
          <span>Rate BrainNote</span>
        </button>
      </div>
    </ModalShell>
  );
};
