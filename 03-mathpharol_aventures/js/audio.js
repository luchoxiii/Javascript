/**
 * js/audio.js
 * Motor de sonido procedural con Web Audio API (efectos y música ambiental egipcia).
 */
window.MathPharaoh = window.MathPharaoh || {};

(function (MP) {
  class AudioManager {
    constructor(settings = { sfx: true, music: true }) {
      this.ctx = null;
      this.sfxEnabled = settings.sfx !== false;
      this.musicEnabled = settings.music !== false;
      this.musicTimer = null;
      this.musicStep = 0;
      this.isPlayingMusic = false;

      // Escala frigia dominante (sonoridad egipcia / Hijaz) en Hz (D4, Eb4, F#4, G4, A4, Bb4, C5, D5)
      this.egyptScale = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33];
      this.melodyPattern = [0, 2, 3, 4, 3, 2, 1, 0, 4, 5, 4, 3, 2, 1, 2, 0];
      this.bassPattern = [146.83, 146.83, 155.56, 146.83, 196.0, 196.0, 155.56, 146.83];
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    unlock() {
      this.ensureContext();
      if (this.musicEnabled && !this.isPlayingMusic) {
        this.startMusic();
      }
    }

    setSfxEnabled(enabled) {
      this.sfxEnabled = Boolean(enabled);
    }

    setMusicEnabled(enabled) {
      this.musicEnabled = Boolean(enabled);
      if (this.musicEnabled) {
        this.startMusic();
      } else {
        this.stopMusic();
      }
    }

    playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'sine', volume = 0.12, delay = 0 }) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClick() {
      this.playTone({ freq: 520, endFreq: 680, duration: 0.06, type: 'triangle', volume: 0.09 });
    }

    playJump() {
      this.playTone({ freq: 240, endFreq: 560, duration: 0.14, type: 'sine', volume: 0.12 });
    }

    playCoin() {
      this.playTone({ freq: 880, duration: 0.08, type: 'triangle', volume: 0.12, delay: 0 });
      this.playTone({ freq: 1320, duration: 0.14, type: 'triangle', volume: 0.11, delay: 0.06 });
    }

    playTreasure() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.playTone({ freq: n, duration: 0.16, type: 'triangle', volume: 0.13, delay: i * 0.07 });
      });
    }

    playDoorOpen() {
      this.playTone({ freq: 180, endFreq: 320, duration: 0.25, type: 'sawtooth', volume: 0.08 });
      this.playTone({ freq: 440, duration: 0.18, type: 'triangle', volume: 0.11, delay: 0.12 });
      this.playTone({ freq: 587.33, duration: 0.24, type: 'triangle', volume: 0.12, delay: 0.24 });
    }

    playCorrect() {
      this.playTone({ freq: 587.33, duration: 0.11, type: 'triangle', volume: 0.14, delay: 0 });
      this.playTone({ freq: 739.99, duration: 0.11, type: 'triangle', volume: 0.14, delay: 0.08 });
      this.playTone({ freq: 880.0, duration: 0.22, type: 'triangle', volume: 0.15, delay: 0.16 });
    }

    playWrong() {
      this.playTone({ freq: 240, endFreq: 165, duration: 0.22, type: 'sawtooth', volume: 0.11, delay: 0 });
      this.playTone({ freq: 170, endFreq: 130, duration: 0.24, type: 'sawtooth', volume: 0.1, delay: 0.16 });
    }

    playHint() {
      this.playTone({ freq: 660, duration: 0.12, type: 'sine', volume: 0.11, delay: 0 });
      this.playTone({ freq: 990, duration: 0.18, type: 'sine', volume: 0.1, delay: 0.08 });
    }

    playStomp() {
      this.playTone({ freq: 340, endFreq: 120, duration: 0.13, type: 'square', volume: 0.1 });
    }

    playHurt() {
      this.playTone({ freq: 300, endFreq: 95, duration: 0.26, type: 'sawtooth', volume: 0.14 });
    }

    playVictory() {
      const fanfare = [392.0, 493.88, 587.33, 739.99, 880.0, 1174.66];
      fanfare.forEach((n, idx) => {
        this.playTone({
          freq: n,
          duration: idx === fanfare.length - 1 ? 0.45 : 0.14,
          type: 'triangle',
          volume: 0.14,
          delay: idx * 0.09
        });
      });
    }

    playDefeat() {
      const notes = [369.99, 311.13, 293.66, 220.0];
      notes.forEach((n, idx) => {
        this.playTone({
          freq: n,
          duration: 0.24,
          type: 'sawtooth',
          volume: 0.09,
          delay: idx * 0.16
        });
      });
    }

    startMusic() {
      if (!this.musicEnabled || this.isPlayingMusic) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      this.isPlayingMusic = true;
      this.musicTimer = window.setInterval(() => {
        if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;

        const now = this.ctx.currentTime;
        const noteIdx = this.melodyPattern[this.musicStep % this.melodyPattern.length];
        const freq = this.egyptScale[noteIdx];

        // Melodía suave estilo laúd/flauta egipcia
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);

        // Bajo rítmico cada 2 pulsos
        if (this.musicStep % 2 === 0) {
          const bassFreq = this.bassPattern[(this.musicStep / 2) % this.bassPattern.length];
          const bassOsc = this.ctx.createOscillator();
          const bassGain = this.ctx.createGain();
          bassOsc.type = 'sine';
          bassOsc.frequency.setValueAtTime(bassFreq, now);
          bassGain.gain.setValueAtTime(0.0001, now);
          bassGain.gain.linearRampToValueAtTime(0.038, now + 0.02);
          bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
          bassOsc.connect(bassGain);
          bassGain.connect(this.ctx.destination);
          bassOsc.start(now);
          bassOsc.stop(now + 0.58);
        }

        this.musicStep++;
      }, 420);
    }

    stopMusic() {
      this.isPlayingMusic = false;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  MP.AudioManager = AudioManager;
})(window.MathPharaoh);
