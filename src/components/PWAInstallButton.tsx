import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { soundEngine } from '../utils/sound';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          soundEngine.playTap();
          void install();
        }}
        className="sketch-btn w-full py-2.5 rounded-2xl bg-[#BEF264] hover:bg-[#A3E635] flex items-center justify-center gap-2 font-display font-bold text-sm text-[#1E1B18]"
      >
        <Download className="w-4 h-4" />
        <span>Install Offline App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setShowIOSGuide((v) => !v);
          }}
          className="sketch-btn w-full py-2.5 rounded-2xl bg-[#FEF08A] flex items-center justify-center gap-2 font-display font-bold text-sm text-[#1E1B18]"
        >
          <Download className="w-4 h-4" />
          <span>Install for Offline Play</span>
        </button>

        {showIOSGuide && (
          <div className="p-3 rounded-xl bg-amber-50 border-2 border-[#1E1B18] font-hand text-sm leading-snug text-[#1E1B18]">
            Tap <strong>Share</strong> in Safari, then choose <strong>Add to Home Screen</strong> to play offline anytime.
          </div>
        )}
      </>
    );
  }

  return null;
};
