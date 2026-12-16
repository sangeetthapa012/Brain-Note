import React from 'react';
import { X } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  accentColor?: string;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  title,
  onClose,
  accentColor = '#FDE68A',
  children,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[375px] max-h-[86dvh] flex flex-col rounded-[22px] bg-[#FFFDF7] border-[3.5px] border-[#1E1B18] shadow-[0_8px_0_#1E1B18] overflow-hidden animate-pop-in"
      >
        {/* Top Modal Banner */}
        <div
          className="px-4 py-3 border-b-[3px] border-[#1E1B18] flex items-center justify-between"
          style={{ backgroundColor: accentColor }}
        >
          <h3 className="font-display font-bold text-xl tracking-wide text-[#1E1B18]">
            {title}
          </h3>
          <button
            type="button"
            aria-label="Close"
            onClick={() => {
              soundEngine.playTap();
              onClose();
            }}
            className="sketch-btn w-9 h-9 rounded-xl bg-white flex items-center justify-center"
          >
            <X className="w-5 h-5 stroke-[3]" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 overflow-y-auto no-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
};
