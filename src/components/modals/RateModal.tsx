import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { LanguageCode } from '../../types/game';
import { t } from '../../utils/i18n';
import { soundEngine } from '../../utils/sound';

interface RateModalProps {
  language: LanguageCode;
  initialStars: number;
  alreadyRated: boolean;
  onSubmitRating: (stars: number) => void;
  onClose: () => void;
}

export const RateModal: React.FC<RateModalProps> = ({
  language,
  initialStars,
  alreadyRated,
  onSubmitRating,
  onClose,
}) => {
  const strings = t(language);
  const [stars, setStars] = useState(initialStars || 5);
  const [submitted, setSubmitted] = useState(false);

  return (
    <ModalShell title={strings.rateTitle} accentColor="#FDE047" onClose={onClose}>
      <div className="flex flex-col items-center text-center gap-3 py-1">
        <p className="font-display font-bold text-xl text-[#1E1B18]">
          {strings.rateQuestion}
        </p>

        <div className="flex items-center justify-center gap-2 my-2">
          {[1, 2, 3, 4, 5].map((n) => {
            const active = n <= stars;
            return (
              <button
                key={n}
                type="button"
                aria-label={`${n} stars`}
                onClick={() => {
                  soundEngine.playPop();
                  setStars(n);
                }}
                className="p-1 transition-transform active:scale-90 hover:scale-110"
              >
                <Star
                  className={`w-10 h-10 stroke-[2.5] ${
                    active ? 'fill-[#FACC15] text-[#1E1B18]' : 'fill-white text-[#1E1B18]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {!submitted ? (
          <>
            <p className="font-hand text-base text-slate-700">
              {alreadyRated
                ? 'Update your rating anytime!'
                : 'Submit your rating to earn +15 bonus Lightbulbs!'}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playSuccess();
                setSubmitted(true);
                onSubmitRating(stars);
              }}
              className="sketch-btn w-full py-3 rounded-2xl bg-[#4ADE80] font-display font-bold text-lg"
            >
              {strings.submit}
            </button>
          </>
        ) : (
          <div className="w-full p-3.5 rounded-2xl bg-[#DCFCE7] border-[2.5px] border-[#1E1B18] animate-pop-in">
            <p className="font-display font-bold text-lg text-[#166534]">
              {strings.rateThanks}
            </p>
            <p className="font-hand text-base mt-1">
              You rated BrainNote {stars}/5 stars!
            </p>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
