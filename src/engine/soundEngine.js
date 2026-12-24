/**
 * Pure Offline Web Audio API Sound & Haptics Synthesizer
 * Zero network audio files required — works 100% offline on iOS/Android mobile browsers!
 */
class CampfireSoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.crackleEnabled = false;
    this._crackleNodes = null;
    this._crackleTimer = null;
    this._stopFadeTimer = null;
    this._visibilityBound = false;
    this._onVisibilityChange = () => {
      if (!this.crackleEnabled) return;
      if (document.hidden) {
        this._teardownCrackle(false);
      } else {
        this._startCrackle();
      }
    };
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
  }

  setCrackleEnabled(flag) {
    const next = Boolean(flag);
    if (next === this.crackleEnabled) return;
    this.crackleEnabled = next;
    if (next) {
      this._bindVisibility();
      this._startCrackle();
    } else {
      this._teardownCrackle(true);
    }
  }

  _bindVisibility() {
    if (this._visibilityBound || typeof document === 'undefined') return;
    document.addEventListener('visibilitychange', this._onVisibilityChange);
    this._visibilityBound = true;
  }

  _ensureCtx(ignoreSfxMute = false) {
    if ((!ignoreSfxMute && !this.enabled) || typeof window === 'undefined') return null;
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

  _startCrackle() {
    if (this._crackleNodes || typeof window === 'undefined') return;
    try {
      if (this._stopFadeTimer) {
        clearTimeout(this._stopFadeTimer);
        this._stopFadeTimer = null;
      }
      const ctx = this._ensureCtx(true);
      if (!ctx) return;

      const sampleRate = ctx.sampleRate || 44100;
      const master = ctx.createGain();
      const now = ctx.currentTime;
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(1, now + 0.45);
      master.connect(ctx.destination);

      // 1. Warm brown-filtered low hearth bed (4s seamless loop)
      const bedLen = Math.floor(sampleRate * 4);
      const bedBuf = ctx.createBuffer(1, bedLen, sampleRate);
      const bedData = bedBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bedLen; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.025 * white) / 1.025;
        bedData[i] = lastOut * 3.2;
      }
      // Smooth 40ms crossfade at loop seam to avoid click
      const fadeSamples = Math.min(2048, Math.floor(bedLen * 0.05));
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        bedData[bedLen - fadeSamples + i] =
          bedData[bedLen - fadeSamples + i] * (1 - t) + bedData[i] * t;
      }

      const bedSrc = ctx.createBufferSource();
      bedSrc.buffer = bedBuf;
      bedSrc.loop = true;

      const bedFilter = ctx.createBiquadFilter();
      bedFilter.type = 'lowpass';
      bedFilter.frequency.setValueAtTime(175, now);

      const bedGain = ctx.createGain();
      bedGain.gain.setValueAtTime(0.055, now);

      // Gentle breathing LFO for warm flickering flame body
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.24, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.015, now);
      lfo.connect(lfoGain);
      lfoGain.connect(bedGain.gain);

      bedSrc.connect(bedFilter);
      bedFilter.connect(bedGain);
      bedGain.connect(master);

      // 2. Soft mid-flame whisper (bandpass ~620Hz)
      const hissSrc = ctx.createBufferSource();
      hissSrc.buffer = bedBuf;
      hissSrc.loop = true;

      const hissFilter = ctx.createBiquadFilter();
      hissFilter.type = 'bandpass';
      hissFilter.frequency.setValueAtTime(640, now);
      hissFilter.Q.setValueAtTime(0.8, now);

      const hissGain = ctx.createGain();
      hissGain.gain.setValueAtTime(0.018, now);

      hissSrc.connect(hissFilter);
      hissFilter.connect(hissGain);
      hissGain.connect(master);

      bedSrc.start(now);
      hissSrc.start(now);
      lfo.start(now);

      this._crackleNodes = { master, bedSrc, hissSrc, lfo };

      // 3. Organic dry-wood crackles & ember pops
      const schedulePop = () => {
        if (!this.crackleEnabled || !this._crackleNodes) return;
        const delayMs = 210 + Math.floor(Math.random() * 820);
        this._crackleTimer = window.setTimeout(() => {
          this._spawnCracklePop();
          // Occasional double crackle
          if (Math.random() < 0.28) {
            window.setTimeout(() => this._spawnCracklePop(0.65), 40 + Math.floor(Math.random() * 65));
          }
          schedulePop();
        }, delayMs);
      };
      schedulePop();
    } catch {
      // Ignore Web Audio errors on restricted/headless devices
    }
  }

  _spawnCracklePop(scale = 1) {
    if (!this.crackleEnabled || !this._crackleNodes || !this.ctx) return;
    try {
      const ctx = this.ctx;
      if (ctx.state === 'suspended') return;
      const now = ctx.currentTime;
      const dur = 0.012 + Math.random() * 0.022;
      const len = Math.max(64, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const decay = Math.pow(1 - i / len, 2.2);
        data[i] = (Math.random() * 2 - 1) * decay;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1700 + Math.random() * 2800, now);
      filter.Q.setValueAtTime(1.8 + Math.random() * 2.2, now);

      const gain = ctx.createGain();
      const peak = (0.032 + Math.random() * 0.055) * scale;
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this._crackleNodes.master);
      src.start(now);
      src.stop(now + dur + 0.01);
    } catch {
      // Ignore
    }
  }

  _teardownCrackle(smooth = true) {
    if (this._crackleTimer) {
      clearTimeout(this._crackleTimer);
      this._crackleTimer = null;
    }
    const nodes = this._crackleNodes;
    if (!nodes) return;
    this._crackleNodes = null;

    const cleanup = () => {
      try {
        nodes.bedSrc.stop();
        nodes.hissSrc.stop();
        nodes.lfo.stop();
        nodes.master.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    };

    if (smooth && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        nodes.master.gain.cancelScheduledValues(now);
        nodes.master.gain.setValueAtTime(nodes.master.gain.value || 0.001, now);
        nodes.master.gain.linearRampToValueAtTime(0.0001, now + 0.3);
        this._stopFadeTimer = window.setTimeout(cleanup, 340);
        return;
      } catch {
        // Fallback immediate cleanup
      }
    }
    cleanup();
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

  /** One wooden knock of the die on the table; strength 0-1. */
  playKnock(strength = 0.5) {
    this.haptic(Math.round(6 + 16 * strength));
    this.playTone(210 - 60 * strength, 0.05, 'triangle', 0.03 + 0.08 * strength, 0);
    this.playTone(620, 0.018, 'square', 0.008 + 0.012 * strength, 0);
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

  playMatchStrike() {
    this.haptic([18, 25, 22]);
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const duration = 0.24;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(3600, ctx.currentTime + duration);
    filter.Q.setValueAtTime(1.4, ctx.currentTime);

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);

    // Tiny warm spark pop right after scratch
    this.playTone(680, 0.07, 'triangle', 0.06, 0.14);
    this.playTone(960, 0.09, 'sine', 0.05, 0.19);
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

