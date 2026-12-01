// Emberfall Hollow — gathering: the axe swing, hits, pickups, particles, floaters.
const Floaters = {
  list: [],
  add(x, y, text, color) { this.list.push({ x, y, text, color: color || '#fff', life: 1.1 }); },
  update(dt) {
    for (const f of this.list) { f.life -= dt; f.y -= 26 * dt; }
    this.list = this.list.filter((f) => f.life > 0);
  },
  draw(ctx) {
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    for (const f of this.list) {
      ctx.globalAlpha = Math.min(1, f.life * 1.6);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  },
};

const Gather = {
  parts: [],
  spawn(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, s = 30 + Math.random() * 70;
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 0.5 + Math.random() * 0.3, color });
    }
  },
  update(dt) {
    for (const p of this.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; }
    this.parts = this.parts.filter((p) => p.life > 0);
  },
  draw(ctx) {
    for (const p of this.parts) {
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
  },

  // A click at world point (wx, wy): hit the nearest wolf, else the nearest
  // resource in reach, else a whiff. Returns true when something was hit.
  attempt(wx, wy) {
    Player.swing = 0.35;
    const wolf = Threat.nearestWolf(wx, wy, 95);
    if (wolf) {
      wolf.hp -= 1;
      wolf.kx = (wolf.x - Player.x) * 0.9; wolf.ky = (wolf.y - Player.y) * 0.9;
      this.spawn(wolf.x, wolf.y, '#c8ccd4', 8);
      Sfx.chop();
      if (wolf.hp <= 0) Threat.kill(wolf);
      return true;
    }
    let best = null, bestD = 95, bestKind = '';
    for (const t of World.trees) {
      const d = Math.hypot(wx - t.x, wy - t.y);
      if (d < bestD) { best = t; bestD = d; bestKind = 'tree'; }
    }
    for (const k of World.rocks) {
      const d = Math.hypot(wx - k.x, wy - k.y);
      if (d < bestD) { best = k; bestD = d; bestKind = 'rock'; }
    }
    for (const b of World.bushes) {
      const d = Math.hypot(wx - b.x, wy - b.y);
      if (d < bestD) { best = b; bestD = d; bestKind = 'bush'; }
    }
    for (const g of World.grass) {
      const d = Math.hypot(wx - g.x, wy - g.y);
      if (d < bestD) { best = g; bestD = d; bestKind = 'grass'; }
    }
    if (!best) return false;
    if (bestKind === 'tree') {
      best.hp--;
      Player.inv.wood++;
      this.spawn(best.x, best.y - 10, '#a9804e', 7);
      Floaters.add(best.x, best.y - 40, '+1 wood', '#e8c98a');
      Sfx.chop();
      if (best.hp <= 0) {
        Player.inv.wood += 2;
        Floaters.add(best.x, best.y - 56, '+2 wood (felled)', '#e8c98a');
        World.trees.splice(World.trees.indexOf(best), 1);
      }
    } else if (bestKind === 'rock') {
      best.hp--;
      Player.inv.stone++;
      this.spawn(best.x, best.y - 8, '#9a9aa2', 7);
      Floaters.add(best.x, best.y - 30, '+1 stone', '#c8ccd4');
      Sfx.chop();
      if (best.hp <= 0) {
        Player.inv.stone += 2;
        World.rocks.splice(World.rocks.indexOf(best), 1);
      }
    } else if (bestKind === 'bush') {
      if (best.berries > 0) {
        best.berries--;
        best.regrow = 25;
        Player.inv.berry++;
        this.spawn(best.x, best.y - 8, '#d63a4e', 6);
        Floaters.add(best.x, best.y - 30, '+1 berry', '#e26a7a');
        Sfx.pickup();
      } else {
        Floaters.add(best.x, best.y - 30, 'no berries yet', '#e8e0c8');
      }
    } else {
      Player.inv.fibre++;
      this.spawn(best.x, best.y - 6, '#8aa860', 5);
      Floaters.add(best.x, best.y - 26, '+1 fibre', '#a8c686');
      Sfx.pickup();
      World.grass.splice(World.grass.indexOf(best), 1);
    }
    return true;
  },
};
