// Emberfall Hollow — the day/night cycle: safe-ish days, dangerous nights, and the
// darkness overlay with pools of light punched out around fires, the torch and the player.
const DayNight = {
  t: 0.18, // 0..1 across one day: 0-0.55 day, 0.55-0.68 dusk, 0.68-1 night
  day: 1,
  cycle: 150, // seconds per full day
  lightCv: null,

  reset() { this.t = 0.18; this.day = 1; },

  update(dt) {
    this.t += dt / this.cycle;
    if (this.t >= 1) {
      this.t -= 1;
      this.day++;
      Sfx.chime();
    }
  },

  phase() {
    if (this.t < 0.55) return 'day';
    if (this.t < 0.68) return 'dusk';
    return 'night';
  },

  isNight() { return this.t >= 0.68; },
  isDusk() { return this.t >= 0.55 && this.t < 0.68; },

  darkness() {
    if (this.t < 0.55) return 0;
    if (this.t < 0.68) return ((this.t - 0.55) / 0.13) * 0.28;
    return 0.28 + ((this.t - 0.68) / 0.32) * 0.30;
  },

  // Sun/moon position on the dial, 0..1 around the circle (dawn at left, dusk at right).
  dialPos() { return this.t; },

  drawDarkness(ctx, vw, vh, cam, lights) {
    const d = this.darkness();
    if (d <= 0.01) return;
    if (!this.lightCv) this.lightCv = document.createElement('canvas');
    const lc = this.lightCv;
    if (lc.width !== vw || lc.height !== vh) { lc.width = vw; lc.height = vh; }
    const l = lc.getContext('2d');
    l.globalCompositeOperation = 'source-over';
    l.clearRect(0, 0, vw, vh);
    l.fillStyle = this.isDusk() ? 'rgba(38,24,64,' + d + ')' : 'rgba(8,12,34,' + d + ')';
    l.fillRect(0, 0, vw, vh);
    l.globalCompositeOperation = 'destination-out';
    for (const li of lights) {
      const sx = li.x - cam.x, sy = li.y - cam.y;
      const g = l.createRadialGradient(sx, sy, 10, sx, sy, li.r);
      g.addColorStop(0, 'rgba(0,0,0,0.95)');
      g.addColorStop(0.7, 'rgba(0,0,0,0.55)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      l.fillStyle = g;
      l.beginPath(); l.arc(sx, sy, li.r, 0, 6.283); l.fill();
    }
    ctx.drawImage(lc, 0, 0);
  },
};
