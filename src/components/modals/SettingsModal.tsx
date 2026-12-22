import React, { useState } from 'react';
import { Volume2, VolumeX, Music, Smartphone, Globe, RotateCcw, Shield, Info, Palette } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { GameSettings, LanguageCode, PaperTheme } from '../../types/game';
import { t } from '../../utils/i18n';
import { soundEngine } from '../../utils/sound';
import { PAPER_THEMES } from '../../utils/retentionManager';
import { PWAInstallButton } from '../PWAInstallButton';

interface SettingsModalProps {
  settings: GameSettings;
  paperTheme: PaperTheme;
  onUpdateSettings: (next: GameSettings) => void;
  onChangePaperTheme: (theme: PaperTheme) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const LANGS: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  paperTheme,
  onUpdateSettings,
  onChangePaperTheme,
  onResetProgress,
  onClose,
}) => {
  const strings = t(settings.language);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showInfoTab, setShowInfoTab] = useState<'none' | 'privacy' | 'about'>('none');

  const toggleField = (field: 'soundEnabled' | 'musicEnabled' | 'vibrationEnabled') => {
    const next = { ...settings, [field]: !settings[field] };
    onUpdateSettings(next);
    soundEngine.configure(next.soundEnabled, next.musicEnabled, next.vibrationEnabled);
    soundEngine.playTap();
  };

  return (
    <ModalShell title={strings.settings} accentColor="#BAE6FD" onClose={onClose}>
      <div className="flex flex-col gap-3">
        {/* Sound FX */}
        <button
          type="button"
          onClick={() => toggleField('soundEnabled')}
          className="sketch-btn w-full px-3.5 py-2.5 rounded-2xl bg-white flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5 font-display font-bold text-base">
            {settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            <span>{strings.soundFx}</span>
          </div>
          <span
            className={`px-3 py-0.5 rounded-lg border-2 border-[#1E1B18] font-display font-bold text-xs ${
              settings.soundEnabled ? 'bg-[#4ADE80]' : 'bg-slate-200'
            }`}
          >
            {settings.soundEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* Background Music */}
        <button
          type="button"
          onClick={() => toggleField('musicEnabled')}
          className="sketch-btn w-full px-3.5 py-2.5 rounded-2xl bg-white flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5 font-display font-bold text-base">
            <Music className="w-5 h-5" />
            <span>{strings.music}</span>
          </div>
          <span
            className={`px-3 py-0.5 rounded-lg border-2 border-[#1E1B18] font-display font-bold text-xs ${
              settings.musicEnabled ? 'bg-[#4ADE80]' : 'bg-slate-200'
            }`}
          >
            {settings.musicEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* Vibration */}
        <button
          type="button"
          onClick={() => toggleField('vibrationEnabled')}
          className="sketch-btn w-full px-3.5 py-2.5 rounded-2xl bg-white flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5 font-display font-bold text-base">
            <Smartphone className="w-5 h-5" />
            <span>{strings.vibration}</span>
          </div>
          <span
            className={`px-3 py-0.5 rounded-lg border-2 border-[#1E1B18] font-display font-bold text-xs ${
              settings.vibrationEnabled ? 'bg-[#4ADE80]' : 'bg-slate-200'
            }`}
          >
            {settings.vibrationEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* Notebook Paper Theme */}
        <div className="p-3 rounded-2xl bg-[#F8FAFC] border-[2.5px] border-[#1E1B18]">
          <div className="flex items-center gap-2 font-display font-bold text-sm mb-2">
            <Palette className="w-4 h-4" />
            <span>Notebook Paper</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PAPER_THEMES.map((theme) => {
              const active = paperTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onChangePaperTheme(theme.id);
                  }}
                  style={{
                    backgroundColor: theme.swatchBg,
                    color: theme.swatchInk,
                    backgroundImage: `linear-gradient(to bottom, transparent 14px, ${theme.swatchLine} 15px, transparent 16px)`,
                  }}
                  className={`py-2 px-2.5 rounded-xl border-[2.5px] font-display font-bold text-xs transition-transform active:translate-y-0.5 ${
                    active
                      ? 'border-[#FB923C] ring-2 ring-[#FB923C] shadow-[0_2px_0_#1E1B18]'
                      : 'border-[#1E1B18]'
                  }`}
                >
                  {active ? `✓ ${theme.label}` : theme.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Language */}
        <div className="p-3 rounded-2xl bg-[#F8FAFC] border-[2.5px] border-[#1E1B18]">
          <div className="flex items-center gap-2 font-display font-bold text-sm mb-2">
            <Globe className="w-4 h-4" />
            <span>{strings.language}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  onUpdateSettings({ ...settings, language: l.code });
                }}
                className={`py-1.5 px-2 rounded-xl border-2 border-[#1E1B18] font-display font-bold text-xs ${
                  settings.language === l.code ? 'bg-[#FB923C]' : 'bg-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Privacy & About */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setShowInfoTab((cur) => (cur === 'privacy' ? 'none' : 'privacy'));
            }}
            className="sketch-btn flex-1 py-2 rounded-xl bg-white flex items-center justify-center gap-1.5 font-display font-bold text-xs"
          >
            <Shield className="w-4 h-4" />
            <span>Privacy</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setShowInfoTab((cur) => (cur === 'about' ? 'none' : 'about'));
            }}
            className="sketch-btn flex-1 py-2 rounded-xl bg-white flex items-center justify-center gap-1.5 font-display font-bold text-xs"
          >
            <Info className="w-4 h-4" />
            <span>About</span>
          </button>
        </div>

        {showInfoTab === 'privacy' && (
          <div className="p-3 rounded-xl bg-sky-50 border-2 border-[#1E1B18] font-hand text-sm leading-snug">
            Your progress, unlocked levels, lightbulbs, and rating are stored locally on your device. No personal data leaves your browser.
          </div>
        )}
        {showInfoTab === 'about' && (
          <div className="p-3 rounded-xl bg-amber-50 border-2 border-[#1E1B18] font-hand text-sm leading-snug">
            BrainNote: Sketchbook Quiz is a hand-drawn puzzle book featuring 669 brain teasers, daily challenges, and interactive logic tricks.
          </div>
        )}

        <PWAInstallButton />

        {/* Reset Progress */}
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setConfirmReset(true);
            }}
            className="sketch-btn w-full py-2.5 rounded-2xl bg-[#FEE2E2] flex items-center justify-center gap-2 font-display font-bold text-sm text-[#991B1B]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{strings.resetProgress}</span>
          </button>
        ) : (
          <div className="p-3 rounded-2xl bg-[#FEE2E2] border-[2.5px] border-[#DC2626] flex flex-col gap-2 text-center">
            <p className="font-hand text-base font-bold text-[#7F1D1D]">
              Erase all solved levels and reset lightbulbs to 50?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="sketch-btn flex-1 py-2 rounded-xl bg-white font-display font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onResetProgress();
                  setConfirmReset(false);
                  onClose();
                }}
                className="sketch-btn flex-1 py-2 rounded-xl bg-[#EF4444] text-white font-display font-bold text-xs"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
