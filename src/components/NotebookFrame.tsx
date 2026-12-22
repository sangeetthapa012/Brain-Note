import React from 'react';
import { PaperTheme } from '../types/game';

interface NotebookFrameProps {
  paperTheme?: PaperTheme;
  children: React.ReactNode;
}

export const NotebookFrame: React.FC<NotebookFrameProps> = ({
  paperTheme = 'cream',
  children,
}) => {
  return (
    <div
      data-paper-theme={paperTheme}
      className="wood-desk-bg min-h-dvh w-full flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden transition-colors duration-300"
    >
      {/* Subtle decorative wooden desk pencil on wide screens */}
      <div className="hidden lg:block fixed left-10 bottom-14 -rotate-12 pointer-events-none select-none opacity-85">
        <svg width="160" height="28" viewBox="0 0 160 28">
          <rect x="20" y="6" width="112" height="16" rx="2" fill="#FACC15" stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="132" y="6" width="18" height="16" rx="3" fill="#FDA4AF" stroke="#1E1B18" strokeWidth="2.5" />
          <rect x="124" y="6" width="8" height="16" fill="#D1D5DB" stroke="#1E1B18" strokeWidth="2.5" />
          <polygon points="20,6 2,14 20,22" fill="#FDE68A" stroke="#1E1B18" strokeWidth="2.5" />
          <polygon points="8,11 2,14 8,17" fill="#1E1B18" />
        </svg>
      </div>

      {/* Main 9:16 portrait notebook container */}
      <div className="relative w-full max-w-[430px] h-[min(94dvh,840px)] min-h-[600px] flex flex-col">
        {/* Stacked paper layers underneath for realistic depth */}
        <div
          aria-hidden="true"
          className="paper-layer-back absolute inset-0 translate-x-[6px] translate-y-[7px] rounded-[22px] bg-[#E8E2D5] border-[3px] border-[#1E1B18]"
        />
        <div
          aria-hidden="true"
          className="paper-layer-mid absolute inset-0 translate-x-[3px] translate-y-[4px] rounded-[22px] bg-[#F5F0E6] border-[3px] border-[#1E1B18]"
        />

        {/* Primary Notebook Sheet */}
        <div className="relative flex-1 flex flex-col notebook-paper rounded-[22px] border-[3px] border-[#1E1B18] shadow-xl overflow-hidden">
          {/* Top binding holes + spiral rings */}
          <div className="relative h-9 shrink-0 flex items-center justify-around px-5 pt-1.5 z-10">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="relative flex flex-col items-center">
                <div className="w-4 h-4 rounded-full bg-[#C9A678] border-[2.5px] border-[#1E1B18] shadow-inner" />
                <div className="w-1.5 h-3 -mt-6 rounded-full bg-[#57534E] border border-[#1E1B18]" />
              </div>
            ))}
          </div>

          {/* Horizontal margin line near the top */}
          <div className="paper-margin-line w-full h-[2px] bg-red-400/75 shrink-0" />

          {/* Main screen content inside notebook */}
          <div className="relative flex-1 flex flex-col overflow-hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
