/**
 * Pure Offline Web Audio API Sound & Haptics Synthesizer
 * Zero network audio files required — works 100% offline on iOS/Android mobile browsers!
 */
class CampfireSoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
  }

  _ensureCtx() {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  haptic(pattern = 12) {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore on unsupported browsers
    }
  }

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCardFlip() {
    this.haptic(14);
    this.playTone(320, 0.08, 'triangle', 0.06, 0);
    this.playTone(520, 0.14, 'sine', 0.07, 0.045);
  }

  playDiceRoll() {
    this.haptic([10, 35, 12, 35, 18]);
    const notes = [240, 310, 270, 360, 420];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.055, 'triangle', 0.055, idx * 0.065);
    });
  }

  playHop() {
    this.haptic(8);
    this.playTone(460, 0.07, 'sine', 0.05, 0);
  }

  playReaction() {
    this.haptic(10);
    this.playTone(587.33, 0.1, 'sine', 0.06, 0);
    this.playTone(880, 0.16, 'sine', 0.055, 0.06);
  }

  playDigDeeper() {
    this.haptic([10, 20, 15]);
    this.playTone(392, 0.16, 'sine', 0.06, 0);
    this.playTone(493.88, 0.18, 'sine', 0.06, 0.08);
    this.playTone(587.33, 0.24, 'sine', 0.055, 0.16);
  }

  playReverse() {
    this.haptic([15, 25, 15]);
    this.playTone(523.25, 0.09, 'triangle', 0.065, 0);
    this.playTone(392, 0.09, 'triangle', 0.065, 0.07);
    this.playTone(659.25, 0.16, 'triangle', 0.065, 0.14);
  }

  playStokeFire() {
    this.haptic([14, 30, 22]);
    // Warm pentatonic campfire chime
    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, i) => {
      this.playTone(freq, 0.32, 'sine', 0.055, i * 0.065);
    });
  }
}

export const soundEngine = new CampfireSoundEngine();
