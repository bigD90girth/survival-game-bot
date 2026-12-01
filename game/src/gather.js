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

  // A click at world point (wx, wy): hit the nearest wolf or boar, else the
  // nearest resource in reach, else a whiff. A spear reaches further and hits harder.
  attempt(wx, wy) {
    Player.swing = 0.35;
    const reach = Player.hasSpear ? 125 : 95;
    const dmg = Player.hasSpear ? 2 : 1;
    const wolf = Threat.nearestWolf(wx, wy, reach);
    if (wolf) {
      wolf.hp -= dmg;
      wolf.kx = (wolf.x - Player.x) * 0.9; wolf.ky = (wolf.y - Player.y) * 0.9;
      this.spawn(wolf.x, wolf.y, '#c8ccd4', 8);
      Sfx.chop();
      if (wolf.hp <= 0) { Stats.kills++; Threat.kill(wolf); }
      return true;
    }
    let bestB = null, bestBD = reach;
    for (const b of Threat.boars) {
      const d = Math.hypot(wx - b.x, wy - b.y);
      if (d < bestBD) { bestB = b; bestBD = d; }
    }
    if (bestB) {
      bestB.hp -= dmg;
      bestB.kx = (bestB.x - Player.x) * 0.9; bestB.ky = (bestB.y - Player.y) * 0.9;
      bestB.state = 'wander';
      this.spawn(bestB.x, bestB.y, '#a9804e', 8);
      Sfx.chop();
      if (bestB.hp <= 0) Threat.killBoar(bestB);
      return true;
    }
    // Bats: one swing each, and they drop nothing — the reward is the quiet.
    const bat = Threat.nearestBat(wx, wy, reach);
    if (bat) {
      this.spawn(bat.x, bat.y, '#3a3a46', 8);
      Sfx.chop();
      Threat.killBat(bat);
      return true;
    }
    // Glowcap mushrooms: a night harvest, worth more than a berry.
    let bestM = null, bestMD = reach;
    for (const m of World.glowcaps) {
      const d = Math.hypot(wx - m.x, wy - m.y);
      if (d < bestMD) { bestM = m; bestMD = d; }
    }
    if (bestM) {
      World.glowcaps.splice(World.glowcaps.indexOf(bestM), 1);
      Player.inv.glowcap++;
      this.spawn(bestM.x, bestM.y - 6, '#7fe0c3', 7);
      Floaters.add(bestM.x, bestM.y - 30, '+1 glowcap', '#7fe0c3');
      Sfx.pickup();
      return true;
    }
    let best = null, bestD = reach, bestKind = '';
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
      Stats.wood++;
      this.spawn(best.x, best.y - 10, '#a9804e', 7);
      Floaters.add(best.x, best.y - 40, '+1 wood', '#e8c98a');
      Sfx.chop();
      if (best.hp <= 0) {
        Player.inv.wood += 2;
        Stats.wood += 2;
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
