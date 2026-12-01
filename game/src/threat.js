// Emberfall Hollow — the threat: wolves that hunt at night, held back by firelight.
const Threat = {
  wolves: [],
  growlT: 0,

  reset() { this.wolves = []; this.growlT = 0; },

  spawnForNight(count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.283, d = 420 + Math.random() * 260;
      this.wolves.push({
        x: Player.x + Math.cos(a) * d,
        y: Player.y + Math.sin(a) * d,
        hp: 3, speed: 96 + Math.random() * 26,
        atk: 0, kx: 0, ky: 0, phase: Math.random() * 6.283,
      });
    }
    Sfx.growl();
  },

  nearestWolf(wx, wy, rad) {
    let best = null, bestD = rad;
    for (const w of this.wolves) {
      const d = Math.hypot(wx - w.x, wy - w.y);
      if (d < bestD) { best = w; bestD = d; }
    }
    return best;
  },

  kill(wolf) {
    const i = this.wolves.indexOf(wolf);
    if (i >= 0) this.wolves.splice(i, 1);
    Gather.spawn(wolf.x, wolf.y, '#6a6a72', 12);
    Floaters.add(wolf.x, wolf.y - 24, 'wolf down', '#c8ccd4');
    Sfx.wolfDie();
  },

  update(dt, time) {
    this.growlT -= dt;
    if (this.wolves.length > 0 && this.growlT <= 0) { Sfx.growl(); this.growlT = 7 + Math.random() * 5; }
    for (const w of this.wolves) {
      w.atk -= dt;
      w.x += w.kx * dt; w.y += w.ky * dt;
      w.kx *= 0.86; w.ky *= 0.86;
      const dx = Player.x - w.x, dy = Player.y - w.y;
      const d = Math.hypot(dx, dy) || 1;
      // Firelight holds them off: they circle outside the glow instead of closing in.
      let hold = 0;
      for (const f of Craft.fires) {
        const fd = Math.hypot(w.x - f.x, w.y - f.y);
        if (fd < 250) hold = Math.max(hold, 250 - fd);
      }
      if (Player.torchLit && d < 150) hold = Math.max(hold, 90);
      let mx = dx / d, my = dy / d;
      if (hold > 0) {
        const f = Craft.fires[0];
        if (f) {
          const fx = w.x - f.x, fy = w.y - f.y, fl = Math.hypot(fx, fy) || 1;
          const tx = f.x + (fx / fl) * 255, ty = f.y + (fy / fl) * 255;
          const tdx = tx - w.x, tdy = ty - w.y, tl = Math.hypot(tdx, tdy) || 1;
          mx = tdx / tl; my = tdy / tl;
          if (tl < 12) { mx = -fy / fl; my = fx / fl; }
        } else {
          // No fire to circle: the torch alone makes the wolf back away.
          mx = -dx / d; my = -dy / d;
        }
      }
      w.x += mx * w.speed * dt;
      w.y += my * w.speed * dt;
      if (d < 34 && w.atk <= 0) {
        w.atk = 1.1;
        Player.hurt(9, w.x, w.y);
      }
    }
  },

  draw(ctx, time) {
    for (const w of this.wolves) {
      const run = Math.sin(time * 12 + w.phase) * 2;
      const ang = Math.atan2(Player.y - w.y, Player.x - w.x);
      ctx.save();
      ctx.translate(w.x, w.y + run * 0.3);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(0, 12, 14, 5, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#5c5c66';
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 9, 0, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-16, 0, 8, 5, 0.5, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(16, -3, 7, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, -9); ctx.lineTo(14, -16); ctx.lineTo(18, -9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e23a3a';
      ctx.beginPath(); ctx.arc(19, -5, 2, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#3c3c46';
      ctx.beginPath(); ctx.ellipse(24, 0, 5, 3, 0, 0, 6.283); ctx.fill();
      ctx.restore();
    }
  },
};
