// Emberfall Hollow — the threat: wolves that hunt at night, held back by firelight;
// boars that roam by day and charge anything that comes too close; bats that
// flutter in from night 1, fast and erratic; and from night 2, a scarred alpha
// wolf that hits harder and does not scare easily.
const Threat = {
  wolves: [],
  boars: [],
  bats: [],
  growlT: 0,

  reset() { this.wolves = []; this.boars = []; this.bats = []; this.growlT = 0; },

  spawnForNight(count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.283, d = 420 + Math.random() * 260;
      this.wolves.push({
        x: Player.x + Math.cos(a) * d,
        y: Player.y + Math.sin(a) * d,
        hp: 3, speed: 96 + Math.random() * 26, dmg: 9,
        atk: 0, kx: 0, ky: 0, phase: Math.random() * 6.283, alpha: false,
      });
    }
    // From night 2 the pack sends its alpha: bigger, tougher, harder hitting.
    if (DayNight.day >= 2) {
      const a = Math.random() * 6.283, d = 480 + Math.random() * 160;
      this.wolves.push({
        x: Player.x + Math.cos(a) * d,
        y: Player.y + Math.sin(a) * d,
        hp: 6, speed: 112, dmg: 14,
        atk: 0, kx: 0, ky: 0, phase: Math.random() * 6.283, alpha: true,
      });
      Floaters.add(Player.x, Player.y - 40, 'something big is out there…', '#e8e0c8');
    }
    Sfx.growl();
    // Bats come with the dark from night 1: fast, erratic, one swing each.
    this.spawnBats(2 + DayNight.day);
  },

  spawnBats(count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.283, d = 380 + Math.random() * 180;
      this.bats.push({
        x: Player.x + Math.cos(a) * d,
        y: Player.y + Math.sin(a) * d,
        hp: 1, speed: 150, dmg: 5,
        atk: 0, phase: Math.random() * 6.283, wob: 0.6 + Math.random() * 0.8,
      });
    }
  },

  // Two boars wander the hollow by day. They keep to themselves until you
  // come close — then they paw the ground and charge.
  spawnBoars(count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.283, d = 300 + Math.random() * 300;
      this.boars.push({
        x: Math.max(60, Math.min(World.w - 60, Player.x + Math.cos(a) * d)),
        y: Math.max(60, Math.min(World.h - 60, Player.y + Math.sin(a) * d)),
        hp: 4, speed: 68, dir: Math.random() * 6.283, dirT: 2 + Math.random() * 3,
        state: 'wander', stateT: 0, cx: 0, cy: 0, atk: 0, kx: 0, ky: 0, phase: Math.random() * 6.283,
      });
    }
  },

  killBoar(b) {
    const i = this.boars.indexOf(b);
    if (i >= 0) this.boars.splice(i, 1);
    Stats.boars++;
    Player.inv.meat += 2;
    Gather.spawn(b.x, b.y, '#a9804e', 12);
    Floaters.add(b.x, b.y - 24, 'boar down  +2 meat', '#e8c98a');
    Sfx.wolfDie();
  },

  nearestWolf(wx, wy, rad) {
    let best = null, bestD = rad;
    for (const w of this.wolves) {
      const d = Math.hypot(wx - w.x, wy - w.y);
      if (d < bestD) { best = w; bestD = d; }
    }
    return best;
  },

  nearestBat(wx, wy, rad) {
    let best = null, bestD = rad;
    for (const b of this.bats) {
      const d = Math.hypot(wx - b.x, wy - b.y);
      if (d < bestD) { best = b; bestD = d; }
    }
    return best;
  },

  killBat(bat) {
    const i = this.bats.indexOf(bat);
    if (i >= 0) this.bats.splice(i, 1);
    Stats.bats++;
    Gather.spawn(bat.x, bat.y, '#3a3a46', 8);
    Floaters.add(bat.x, bat.y - 20, 'bat down', '#c8ccd4');
    Sfx.wolfDie();
  },

  kill(wolf) {
    const i = this.wolves.indexOf(wolf);
    if (i >= 0) this.wolves.splice(i, 1);
    if (wolf.alpha) {
      Stats.alpha++;
      Gather.spawn(wolf.x, wolf.y, '#ff8c2a', 16);
      Floaters.add(wolf.x, wolf.y - 24, 'ALPHA DOWN  +50', '#ff8c2a');
      Sfx.chime();
    } else {
      Gather.spawn(wolf.x, wolf.y, '#6a6a72', 12);
      Floaters.add(wolf.x, wolf.y - 24, 'wolf down', '#c8ccd4');
    }
    Sfx.wolfDie();
  },

  update(dt, time) {
    this.growlT -= dt;
    if (this.wolves.length > 0 && this.growlT <= 0) { Sfx.growl(); this.growlT = 7 + Math.random() * 5; }
    for (const w of this.wolves) {
      w.atk -= dt;
      w.x += w.kx * dt; w.y += w.ky * dt;
      w.kx *= 0.86; w.ky *= 0.86;
      // Spike traps snap shut on anything that steps on them.
      for (let ti = Craft.traps.length - 1; ti >= 0; ti--) {
        const tr = Craft.traps[ti];
        if (Math.hypot(w.x - tr.x, w.y - tr.y) < 26) {
          w.hp -= 2;
          w.kx = (w.x - tr.x) * 4; w.ky = (w.y - tr.y) * 4;
          Gather.spawn(tr.x, tr.y, '#c8ccd4', 8);
          Floaters.add(tr.x, tr.y - 18, 'trap snaps!', '#f2c14e');
          Craft.traps.splice(ti, 1);
          if (w.hp <= 0) { this.kill(w); break; }
        }
      }
      if (this.wolves.indexOf(w) < 0) continue;
      const dx = Player.x - w.x, dy = Player.y - w.y;
      const d = Math.hypot(dx, dy) || 1;
      // Firelight holds them off: they circle outside the glow instead of closing in.
      // An alpha is bolder: it presses to the edge of the light before circling.
      let hold = 0;
      for (const f of Craft.fires) {
        const fd = Math.hypot(w.x - f.x, w.y - f.y);
        if (fd < 250) hold = Math.max(hold, 250 - fd);
      }
      if (Player.torchLit && d < 150) hold = Math.max(hold, 90);
      if (w.alpha) hold *= 0.45;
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
        Player.hurt(w.dmg, w.x, w.y);
      }
    }

    // Bats: weave toward the player on a sine wobble, too fast to trap —
    // they fly over spike traps. One axe swing each.
    for (const b of this.bats) {
      b.atk -= dt;
      const dx = Player.x - b.x, dy = Player.y - b.y;
      const d = Math.hypot(dx, dy) || 1;
      const wob = Math.sin(time * 6 + b.phase) * b.wob;
      const px = -dy / d, py = dx / d;
      b.x += ((dx / d) + px * wob) * b.speed * dt;
      b.y += ((dy / d) + py * wob) * b.speed * dt;
      if (d < 30 && b.atk <= 0) {
        b.atk = 1.0;
        Player.hurt(b.dmg, b.x, b.y);
      }
    }

    // Boars: wander, telegraph, charge, recover.
    for (const b of this.boars) {
      b.atk -= dt;
      b.x += b.kx * dt; b.y += b.ky * dt;
      b.kx *= 0.86; b.ky *= 0.86;
      for (let ti = Craft.traps.length - 1; ti >= 0; ti--) {
        const tr = Craft.traps[ti];
        if (Math.hypot(b.x - tr.x, b.y - tr.y) < 26) {
          b.hp -= 2;
          Gather.spawn(tr.x, tr.y, '#c8ccd4', 8);
          Floaters.add(tr.x, tr.y - 18, 'trap snaps!', '#f2c14e');
          Craft.traps.splice(ti, 1);
          if (b.hp <= 0) { this.killBoar(b); break; }
        }
      }
      if (this.boars.indexOf(b) < 0) continue;
      const dx = Player.x - b.x, dy = Player.y - b.y;
      const d = Math.hypot(dx, dy) || 1;
      if (b.state === 'wander') {
        b.dirT -= dt;
        if (b.dirT <= 0) { b.dir = Math.random() * 6.283; b.dirT = 2 + Math.random() * 3; }
        b.x += Math.cos(b.dir) * b.speed * dt;
        b.y += Math.sin(b.dir) * b.speed * dt;
        if (d < 130 && !DayNight.isNight()) {
          b.state = 'telegraph'; b.stateT = 0.6;
          Floaters.add(b.x, b.y - 26, '!', '#e23a3a');
          Sfx.growl();
        }
      } else if (b.state === 'telegraph') {
        b.stateT -= dt;
        if (b.stateT <= 0) {
          b.state = 'charge'; b.stateT = 0.75;
          b.cx = dx / d; b.cy = dy / d;
        }
      } else if (b.state === 'charge') {
        b.stateT -= dt;
        b.x += b.cx * 265 * dt;
        b.y += b.cy * 265 * dt;
        if (d < 32 && b.atk <= 0) {
          b.atk = 1.2;
          Player.hurt(8, b.x, b.y);
          b.state = 'recover'; b.stateT = 1.4;
        } else if (b.stateT <= 0) { b.state = 'recover'; b.stateT = 1.2; }
      } else {
        b.stateT -= dt;
        b.x -= b.cx * 30 * dt; b.y -= b.cy * 30 * dt;
        if (b.stateT <= 0) b.state = 'wander';
      }
      b.x = Math.max(30, Math.min(World.w - 30, b.x));
      b.y = Math.max(30, Math.min(World.h - 30, b.y));
    }
  },

  draw(ctx, time) {
    for (const w of this.wolves) {
      const run = Math.sin(time * 12 + w.phase) * 2;
      const ang = Math.atan2(Player.y - w.y, Player.x - w.x);
      const s = w.alpha ? 1.35 : 1;
      ctx.save();
      ctx.translate(w.x, w.y + run * 0.3);
      ctx.rotate(ang);
      ctx.scale(s, s);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(0, 12, 14, 5, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = w.alpha ? '#3a3a46' : '#5c5c66';
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 9, 0, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-16, 0, 8, 5, 0.5, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(16, -3, 7, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, -9); ctx.lineTo(14, -16); ctx.lineTo(18, -9); ctx.closePath(); ctx.fill();
      if (w.alpha) {
        // Scarred alpha: pale chest slash and burning orange eyes.
        ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(2, 4); ctx.stroke();
        ctx.fillStyle = '#ff8c2a';
      } else {
        ctx.fillStyle = '#e23a3a';
      }
      ctx.beginPath(); ctx.arc(19, -5, 2, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#3c3c46';
      ctx.beginPath(); ctx.ellipse(24, 0, 5, 3, 0, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    // Bats: small dark bodies, wings beating fast, red eyes in the dark.
    for (const b of this.bats) {
      const flap = Math.sin(time * 22 + b.phase);
      const ang = Math.atan2(Player.y - b.y, Player.x - b.x);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(0, 8, 8, 3, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#2c2c34';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, s * (10 + flap * 6));
        ctx.lineTo(-16, s * (4 + flap * 3));
        ctx.lineTo(-6, s * 3);
        ctx.closePath(); ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 5, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#e23a3a';
      ctx.beginPath(); ctx.arc(5, -2, 1.6, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    for (const b of this.boars) {
      const run = Math.sin(time * 10 + b.phase) * 1.5;
      const ang = b.state === 'charge' ? Math.atan2(b.cy, b.cx)
        : b.state === 'telegraph' ? Math.atan2(Player.y - b.y, Player.x - b.x)
        : b.dir;
      const shake = b.state === 'telegraph' ? Math.sin(time * 30) * 2 : 0;
      ctx.save();
      ctx.translate(b.x + shake, b.y + run * 0.3);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(0, 12, 15, 5, 0, 0, 6.283); ctx.fill();
      // Bristled brown body, pale belly, snout and tusks.
      ctx.fillStyle = '#7a5230';
      ctx.beginPath(); ctx.ellipse(0, 0, 19, 11, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#5d3d22';
      ctx.beginPath(); ctx.ellipse(-2, -8, 14, 5, 0, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(17, -2, 8, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#c98a5e';
      ctx.beginPath(); ctx.ellipse(23, 0, 5, 4, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#f5ecd7';
      ctx.beginPath(); ctx.moveTo(20, 4); ctx.lineTo(26, 7); ctx.lineTo(21, 8); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(20, -6); ctx.lineTo(26, -8); ctx.lineTo(21, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1d1410';
      ctx.beginPath(); ctx.arc(19, -4, 1.8, 0, 6.283); ctx.fill();
      ctx.restore();
    }
  },
};
