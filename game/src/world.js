// Emberfall Hollow — the world: a procedurally scattered hollow of trees, rocks,
// berry bushes and grass. One fixed seed, so the clearing looks the same every load.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const World = {
  w: 2400,
  h: 1800,
  trees: [],
  rocks: [],
  bushes: [],
  grass: [],
  flowers: [],
  patches: [],
  pond: { x: 560, y: 420, r: 130 },
  fireflies: [],
  glowcaps: [],
  rng: mulberry32(20261201),

  scatter() {
    this.trees = []; this.rocks = []; this.bushes = [];
    this.grass = []; this.flowers = []; this.patches = [];
    this.glowcaps = [];
    const r = this.rng;
    const far = (x, y) => Math.hypot(x - 1200, y - 900) > 120;
    const dry = (x, y) => Math.hypot(x - this.pond.x, y - this.pond.y) > this.pond.r + 30;
    for (let i = 0; i < 64; i++) {
      const x = 80 + r() * (this.w - 160), y = 80 + r() * (this.h - 160);
      if (far(x, y) && dry(x, y)) this.trees.push({ x, y, hp: 3, max: 3, sway: r() * 6.28, pine: r() < 0.35 });
    }
    for (let i = 0; i < 30; i++) {
      const x = 80 + r() * (this.w - 160), y = 80 + r() * (this.h - 160);
      if (far(x, y) && dry(x, y)) this.rocks.push({ x, y, hp: 3, max: 3, s: 14 + r() * 10 });
    }
    for (let i = 0; i < 26; i++) {
      const x = 80 + r() * (this.w - 160), y = 80 + r() * (this.h - 160);
      if (far(x, y) && dry(x, y)) this.bushes.push({ x, y, berries: 3, regrow: 0 });
    }
    for (let i = 0; i < 110; i++) this.grass.push({ x: r() * this.w, y: r() * this.h, h: 6 + r() * 8 });
    for (let i = 0; i < 46; i++) this.flowers.push({ x: r() * this.w, y: r() * this.h, c: ['#e8a2c0', '#f2d16b', '#c9b8f0'][i % 3] });
    for (let i = 0; i < 26; i++) this.patches.push({ x: r() * this.w, y: r() * this.h, r: 60 + r() * 130, c: r() < 0.5 ? '#5d7a44' : '#6d8a4e' });
    this.fireflies = [];
    for (let i = 0; i < 42; i++) {
      this.fireflies.push({ x: r() * this.w, y: r() * this.h, ph: r() * 6.28, sp: 0.4 + r() * 0.8 });
    }
    this.spawnGlowcaps(6);
  },

  // Glowcap mushrooms: pale teal caps that shine at night. A reason to leave
  // the fire after dark — each one eats for +30 hunger and +10 health. A few
  // more sprout every dawn.
  spawnGlowcaps(n) {
    const r = this.rng;
    for (let i = 0; i < n; i++) {
      const x = 80 + r() * (this.w - 160), y = 80 + r() * (this.h - 160);
      if (Math.hypot(x - 1200, y - 900) > 120 && Math.hypot(x - this.pond.x, y - this.pond.y) > this.pond.r + 30) {
        this.glowcaps.push({ x, y, ph: r() * 6.28 });
      }
    }
  },

  // True when a circle of radius rad at (x, y) hits a tree, a rock, a wall or the pond.
  solidAt(x, y, rad, walls) {
    if (Math.hypot(x - this.pond.x, y - this.pond.y) < this.pond.r * 0.85 + rad) return true;
    for (const t of this.trees) if (Math.hypot(x - t.x, y - t.y) < rad + 14) return true;
    for (const k of this.rocks) if (Math.hypot(x - k.x, y - k.y) < rad + k.s * 0.8) return true;
    for (const wl of walls || []) {
      if (Math.abs(x - wl.x) < rad + 26 && Math.abs(y - wl.y) < rad + 8) return true;
    }
    return false;
  },

  drawGround(ctx, cam, vw, vh) {
    ctx.fillStyle = '#6f8f4f';
    ctx.fillRect(cam.x, cam.y, vw, vh);
    for (const p of this.patches) {
      if (p.x < cam.x - p.r || p.x > cam.x + vw + p.r || p.y < cam.y - p.r || p.y > cam.y + vh + p.r) continue;
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.6, 0, 0, 6.283); ctx.fill();
    }
    // The pond: still blue water, a pale shore ring, reeds at the edge.
    const pd = this.pond;
    if (pd.x + pd.r > cam.x && pd.x - pd.r < cam.x + vw && pd.y + pd.r > cam.y && pd.y - pd.r < cam.y + vh) {
      ctx.fillStyle = '#c9b98a';
      ctx.beginPath(); ctx.ellipse(pd.x, pd.y, pd.r + 8, (pd.r + 8) * 0.72, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#4a7a9e';
      ctx.beginPath(); ctx.ellipse(pd.x, pd.y, pd.r, pd.r * 0.72, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#6fa3c4';
      ctx.beginPath(); ctx.ellipse(pd.x - 28, pd.y - 12, pd.r * 0.45, pd.r * 0.3, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#57703c';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 6.283;
        const rx = pd.x + Math.cos(a) * (pd.r + 2), ry = pd.y + Math.sin(a) * (pd.r + 2) * 0.72;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 3, ry - 16); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(rx + 5, ry); ctx.lineTo(rx + 7, ry - 12); ctx.stroke();
      }
    }
    for (const f of this.flowers) {
      if (f.x < cam.x || f.x > cam.x + vw || f.y < cam.y || f.y > cam.y + vh) continue;
      ctx.fillStyle = f.c;
      ctx.beginPath(); ctx.arc(f.x, f.y, 3, 0, 6.283); ctx.fill();
    }
    ctx.strokeStyle = '#57703c';
    ctx.lineWidth = 2;
    for (const g of this.grass) {
      if (g.x < cam.x || g.x > cam.x + vw || g.y < cam.y || g.y > cam.y + vh) continue;
      ctx.beginPath();
      ctx.moveTo(g.x - 4, g.y); ctx.lineTo(g.x - 2, g.y - g.h);
      ctx.moveTo(g.x, g.y); ctx.lineTo(g.x, g.y - g.h - 3);
      ctx.moveTo(g.x + 4, g.y); ctx.lineTo(g.x + 2, g.y - g.h);
      ctx.stroke();
    }
    // Glowcaps: pale teal mushrooms, their halo brightening as the dark deepens.
    const dark = (typeof DayNight !== 'undefined') ? DayNight.darkness() : 0;
    for (const m of this.glowcaps) {
      if (m.x < cam.x || m.x > cam.x + vw || m.y < cam.y || m.y > cam.y + vh) continue;
      ctx.globalAlpha = 0.25 + dark * 0.55;
      ctx.fillStyle = '#7fe0c3';
      ctx.beginPath(); ctx.arc(m.x, m.y - 6, 12 + dark * 6, 0, 6.283); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#e8e0c8';
      ctx.fillRect(m.x - 2, m.y - 8, 4, 9);
      ctx.fillStyle = '#7fe0c3';
      ctx.beginPath(); ctx.arc(m.x, m.y - 8, 7, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#4aa88a';
      ctx.beginPath(); ctx.arc(m.x - 3, m.y - 10, 1.6, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(m.x + 3, m.y - 11, 1.6, 0, 6.283); ctx.fill();
    }
  },

  drawTree(ctx, t, time) {
    const sway = Math.sin(time * 0.9 + t.sway) * 2;
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(t.x - 5, t.y - 6, 10, 22);
    if (t.pine) {
      // Pine: stacked dark-green triangles instead of round oak crowns.
      ctx.fillStyle = t.hp < t.max ? '#2f5d2e' : '#24492a';
      ctx.beginPath();
      ctx.moveTo(t.x + sway - 20, t.y - 8); ctx.lineTo(t.x + sway, t.y - 46); ctx.lineTo(t.x + sway + 20, t.y - 8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2f6b34';
      ctx.beginPath();
      ctx.moveTo(t.x + sway - 15, t.y - 26); ctx.lineTo(t.x + sway, t.y - 56); ctx.lineTo(t.x + sway + 15, t.y - 26);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = t.hp < t.max ? '#4e7a33' : '#3f6d2c';
      ctx.beginPath(); ctx.arc(t.x + sway, t.y - 26, 22, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#548c38';
      ctx.beginPath(); ctx.arc(t.x - 10 + sway, t.y - 16, 14, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(t.x + 12 + sway, t.y - 18, 13, 0, 6.283); ctx.fill();
    }
    if (t.hp < t.max) {
      ctx.fillStyle = '#e8e0c8';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('x' + t.hp, t.x - 8, t.y - 44);
    }
  },

  // Fireflies drift over the hollow once the light goes — drawn above the
  // darkness overlay so they glow in it.
  drawFireflies(ctx, cam, vw, vh, time, darkness) {
    if (darkness < 0.1) return;
    for (const f of this.fireflies) {
      const sx = f.x - cam.x, sy = f.y - cam.y;
      if (sx < 0 || sx > vw || sy < 0 || sy > vh) continue;
      const wob = Math.sin(time * f.sp + f.ph);
      const glow = 0.35 + 0.65 * Math.max(0, Math.sin(time * 1.4 * f.sp + f.ph));
      ctx.globalAlpha = glow * Math.min(1, darkness * 2);
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath(); ctx.arc(sx + wob * 8, sy + Math.cos(time * f.sp + f.ph) * 6, 2.4, 0, 6.283); ctx.fill();
      ctx.globalAlpha = glow * 0.25 * Math.min(1, darkness * 2);
      ctx.beginPath(); ctx.arc(sx + wob * 8, sy + Math.cos(time * f.sp + f.ph) * 6, 6, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  drawRock(ctx, k) {
    ctx.fillStyle = '#8d8d94';
    ctx.beginPath();
    ctx.moveTo(k.x - k.s, k.y + k.s * 0.5);
    ctx.lineTo(k.x - k.s * 0.5, k.y - k.s * 0.7);
    ctx.lineTo(k.x + k.s * 0.6, k.y - k.s * 0.6);
    ctx.lineTo(k.x + k.s, k.y + k.s * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a9a9b0';
    ctx.beginPath(); ctx.arc(k.x - k.s * 0.2, k.y - k.s * 0.3, k.s * 0.35, 0, 6.283); ctx.fill();
    if (k.hp < k.max) {
      ctx.fillStyle = '#e8e0c8';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('x' + k.hp, k.x - 8, k.y - k.s - 6);
    }
  },

  drawBush(ctx, b) {
    ctx.fillStyle = '#2f5d27';
    ctx.beginPath(); ctx.arc(b.x - 9, b.y - 4, 11, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x + 9, b.y - 4, 11, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y - 12, 13, 0, 6.283); ctx.fill();
    if (b.berries > 0) {
      ctx.fillStyle = '#d63a4e';
      for (let i = 0; i < b.berries; i++) {
        ctx.beginPath(); ctx.arc(b.x - 8 + i * 8, b.y - 8 - (i % 2) * 5, 3.4, 0, 6.283); ctx.fill();
      }
    }
  },
};
