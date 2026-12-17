class SoundFX {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }

  tone(freq, duration = 0.2, type = "sine", gainVal = 0.14) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  bell(freq) {
    this.tone(freq, 0.35, "sine", 0.16);
    this.tone(freq * 2, 0.2, "triangle", 0.06);
  }

  wrong() {
    this.tone(140, 0.2, "sawtooth", 0.12);
  }

  hit() {
    this.tone(95, 0.28, "sawtooth", 0.18);
  }

  win() {
    this.tone(523.3, 0.12, "sine", 0.15);
    setTimeout(() => this.tone(659.3, 0.12, "sine", 0.15), 90);
    setTimeout(() => this.tone(784.0, 0.25, "sine", 0.15), 180);
  }
}

export const sfx = new SoundFX();
