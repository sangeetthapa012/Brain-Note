// Web Audio API synthesizer for crisp playful hand-drawn game SFX
// paired with the custom looping ambient background track.

const BG_MUSIC_URL = '/assets/aistudio/a_measured_pause_897ffd62.mp3';
const BG_MUSIC_TARGET_VOLUME = 0.28;
const BG_MUSIC_DUCK_VOLUME = 0.12;
const FADE_IN_MS = 1400;
const FADE_OUT_MS = 450;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgAudio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private duckTimer: number | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private vibrationEnabled = true;
  private adMuted = false;
  private listenersBound = false;
  private pageHidden = false;

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getBgAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgAudio) {
      const audio = new Audio(BG_MUSIC_URL);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      this.bgAudio = audio;
    }
    return this.bgAudio;
  }

  private bindGlobalListeners() {
    if (this.listenersBound || typeof window === 'undefined') return;
    this.listenersBound = true;

    const unlock = () => {
      if (this.musicEnabled && !this.adMuted && !this.pageHidden) {
        this.startMusic();
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });

    document.addEventListener('visibilitychange', () => {
      this.pageHidden = document.hidden;
      if (this.pageHidden) {
        this.pauseMusicImmediate();
      } else if (this.musicEnabled && !this.adMuted) {
        this.startMusic();
      }
    });
  }

  public configure(sound: boolean, music: boolean, vibration: boolean) {
    this.bindGlobalListeners();
    this.soundEnabled = sound;
    this.vibrationEnabled = vibration;
    if (music !== this.musicEnabled) {
      this.musicEnabled = music;
      if (music && !this.adMuted && !this.pageHidden) {
        this.startMusic();
      } else {
        this.stopMusic();
      }
    } else if (music && !this.adMuted && !this.pageHidden && this.bgAudio?.paused) {
      this.startMusic();
    }
  }

  public setAdMuted(muted: boolean) {
    this.adMuted = muted;
    if (muted) {
      this.pauseMusicImmediate();
    } else if (this.musicEnabled && !this.pageHidden) {
      this.startMusic();
    }
  }

  public vibrate(pattern: number | number[] = 18) {
    if (!this.vibrationEnabled || this.adMuted) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported devices
      }
    }
  }

  public playTap() {
    if (!this.soundEnabled || this.adMuted) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playPop() {
    if (!this.soundEnabled || this.adMuted) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.075);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playSuccess() {
    this.vibrate([25, 40, 45]);
    if (!this.soundEnabled || this.adMuted) return;
    this.duckMusic(1100);
    const ctx = this.getCtx();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  public playError() {
    this.vibrate([35, 30, 35]);
    if (!this.soundEnabled || this.adMuted) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.2);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playCoin() {
    if (!this.soundEnabled || this.adMuted) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    [880, 1318.5].forEach((freq, i) => {
      const start = ctx.currentTime + i * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }

  private clearFade() {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private clearDuck() {
    if (this.duckTimer !== null) {
      window.clearTimeout(this.duckTimer);
      this.duckTimer = null;
    }
  }

  private fadeVolumeTo(target: number, durationMs: number, onComplete?: () => void) {
    const audio = this.bgAudio;
    if (!audio) return;
    this.clearFade();

    const startVol = audio.volume;
    const clampedTarget = Math.max(0, Math.min(1, target));
    const steps = Math.max(1, Math.round(durationMs / 40));
    let currentStep = 0;

    this.fadeTimer = window.setInterval(() => {
      currentStep += 1;
      const t = Math.min(1, currentStep / steps);
      // Ease-out curve for gentle, natural volume transitions
      const eased = 1 - Math.pow(1 - t, 2);
      audio.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * eased));

      if (t >= 1) {
        this.clearFade();
        onComplete?.();
      }
    }, 40);
  }

  private duckMusic(durationMs: number) {
    const audio = this.bgAudio;
    if (!audio || audio.paused || !this.musicEnabled || this.adMuted) return;
    this.clearDuck();
    this.fadeVolumeTo(BG_MUSIC_DUCK_VOLUME, 180);
    this.duckTimer = window.setTimeout(() => {
      this.duckTimer = null;
      if (this.musicEnabled && !this.adMuted && !this.pageHidden && this.bgAudio && !this.bgAudio.paused) {
        this.fadeVolumeTo(BG_MUSIC_TARGET_VOLUME, 600);
      }
    }, durationMs);
  }

  private startMusic() {
    if (this.adMuted || this.pageHidden || typeof window === 'undefined') return;
    const audio = this.getBgAudio();
    if (!audio) return;

    if (!audio.paused) {
      if (this.duckTimer !== null || Math.abs(audio.volume - BG_MUSIC_TARGET_VOLUME) < 0.01) {
        return;
      }
      this.fadeVolumeTo(BG_MUSIC_TARGET_VOLUME, 500);
      return;
    }

    audio.volume = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (this.musicEnabled && !this.adMuted && !this.pageHidden) {
            this.fadeVolumeTo(BG_MUSIC_TARGET_VOLUME, FADE_IN_MS);
          } else {
            this.pauseMusicImmediate();
          }
        })
        .catch(() => {
          // Browser blocked autoplay; will retry smoothly on next user gesture
        });
    }
  }

  private stopMusic() {
    this.clearDuck();
    const audio = this.bgAudio;
    if (!audio || audio.paused) {
      this.clearFade();
      return;
    }
    this.fadeVolumeTo(0, FADE_OUT_MS, () => {
      audio.pause();
    });
  }

  private pauseMusicImmediate() {
    this.clearFade();
    this.clearDuck();
    if (this.bgAudio && !this.bgAudio.paused) {
      this.bgAudio.pause();
    }
  }
}

export const soundEngine = new SoundEngine();
