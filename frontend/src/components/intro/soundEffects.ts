/**
 * Procedural Web Audio API sound generator for authentic ping-pong rally physics.
 * Zero external audio files required.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled: boolean = false;

  private initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * Ping-pong ball hitting paddle / text
   */
  public playBallHit(pitch = 1.0) {
    if (!this.enabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Hollow wooden tap resonance
      osc.type = 'triangle';
      const baseFreq = 840 * pitch;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.05);

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // Audio autoplay policy fallback
    }
  }

  /**
   * Elastic bubble/mitosis pop when a ball replicates out of its parent
   */
  public playPop(pitch = 1.0, volume = 0.38) {
    if (!this.enabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(240 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(920 * pitch, now + 0.05);

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.075);
    } catch {
      // Audio fallback
    }
  }

  /**
   * Heavy ball smash towards camera
   */
  public playSmash() {
    if (!this.enabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      
      // 1. High speed impact crack
      const oscCrack = this.ctx.createOscillator();
      const gainCrack = this.ctx.createGain();
      oscCrack.type = 'sawtooth';
      oscCrack.frequency.setValueAtTime(420, now);
      oscCrack.frequency.exponentialRampToValueAtTime(30, now + 0.35);

      gainCrack.gain.setValueAtTime(0.5, now);
      gainCrack.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      oscCrack.connect(gainCrack);
      gainCrack.connect(this.ctx.destination);
      oscCrack.start(now);
      oscCrack.stop(now + 0.4);

      // 2. Low-frequency cinematic sub bass boom
      const oscBoom = this.ctx.createOscillator();
      const gainBoom = this.ctx.createGain();
      oscBoom.type = 'sine';
      oscBoom.frequency.setValueAtTime(110, now);
      oscBoom.frequency.exponentialRampToValueAtTime(28, now + 0.6);

      gainBoom.gain.setValueAtTime(0.6, now);
      gainBoom.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      oscBoom.connect(gainBoom);
      gainBoom.connect(this.ctx.destination);
      oscBoom.start(now);
      oscBoom.stop(now + 0.6);
    } catch {
      // Audio fallback
    }
  }
}

export const soundFx = new SoundEngine();
