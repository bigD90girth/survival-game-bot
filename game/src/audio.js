// Emberfall Hollow — tiny synthesized sounds (WebAudio only, no files, no network).
const Sfx = {
  ctx: null,
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, dur, type, vol, slide) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  },
  chop() { this.tone(180, 0.08, 'square', 0.10, 90); },
  pickup() { this.tone(660, 0.09, 'sine', 0.10, 990); },
  craft() { this.tone(440, 0.12, 'triangle', 0.12, 660); this.tone(880, 0.10, 'sine', 0.06, 1320); },
  hurt() { this.tone(220, 0.18, 'sawtooth', 0.12, 110); },
  growl() { this.tone(90, 0.35, 'sawtooth', 0.08, 60); },
  eat() { this.tone(520, 0.07, 'sine', 0.10, 700); },
  chime() { this.tone(523, 0.25, 'sine', 0.08); this.tone(784, 0.30, 'sine', 0.06); },
  wolfDie() { this.tone(300, 0.25, 'square', 0.08, 60); },
};
