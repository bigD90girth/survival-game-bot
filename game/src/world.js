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
  rng: mulberry32(20261201),

  scatter() {
    this.trees = []; this.rocks = []; this.bushes = [];
    this.grass = []; this.flowers = []; this.patches = [];
    const r = this.rng;
    const far = (x, y) => Math.hypot(x - 1200, y - 900) > 120;
    for (let i = 0; i < 64; i++) {
      const x = 80 + r() * (this.w - 160), y = 80 + r() * (this.h - 160);
      if (far(x, y)) this.trees.push({ x, y, hp: 3, max: 3, sway: r() * 6.28 });
    }
    for (let i = 0; i < 30; i++) {
      const x = 80 + r() * (this.w - 160), y = 80 + r() * (this.h - 160);
      if (far(x, y)) this.rocks.push({ x, y, hp: 3, max: 3, s: 14 + r() * 10 });
    }
    for (let i = 0; i < 26; i++) {
      const x = 80 + r() * (this.w - 160), y = 80 + r() * (this.h - 160);
      if (far(x, y)) this.bushes.push({ x, y, berries: 3, regrow: 0 });
    }
    for (let i = 0; i < 110; i++) this.grass.push({ x: r() * this.w, y: r() * this.h, h: 6 + r() * 8 });
    for (let i = 0; i < 46; i++) this.flowers.push({ x: r() * this.w, y: r() * this.h, c: ['#e8a2c0', '#f2d16b', '#c9b8f0'][i % 3] });
    for (let i = 0; i < 26; i++) this.patches.push({ x: r() * this.w, y: r() * this.h, r: 60 + r() * 130, c: r() < 0.5 ? '#5d7a44' : '#6d8a4e' });
  },

  // True when a circle of radius rad at (x, y) hits a tree, a rock or a wall.
  solidAt(x, y, rad, walls) {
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
  },

  drawTree(ctx, t, time) {
    const sway = Math.sin(time * 0.9 + t.sway) * 2;
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(t.x - 5, t.y - 6, 10, 22);
    ctx.fillStyle = t.hp < t.max ? '#4e7a33' : '#3f6d2c';
    ctx.beginPath(); ctx.arc(t.x + sway, t.y - 26, 22, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#548c38';
    ctx.beginPath(); ctx.arc(t.x - 10 + sway, t.y - 16, 14, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.arc(t.x + 12 + sway, t.y - 18, 13, 0, 6.283); ctx.fill();
    if (t.hp < t.max) {
      ctx.fillStyle = '#e8e0c8';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('x' + t.hp, t.x - 8, t.y - 44);
    }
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
