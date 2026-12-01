// Emberfall Hollow — crafting and building: campfire, torch, wooden wall,
// spear, spike trap and bandage. Wood spent on a fire cannot become a wall:
// every craft is a trade against the night.
const Craft = {
  fires: [],
  walls: [],
  traps: [],
  menuOpen: false,
  recipes: [
    { key: '1', name: 'Campfire', cost: { wood: 5, stone: 3 }, desc: 'Light, warmth, cooking. Wolves keep their distance.' },
    { key: '2', name: 'Torch', cost: { wood: 2, fibre: 1 }, desc: 'Portable light. Wolves hesitate near it.' },
    { key: '3', name: 'Wooden wall', cost: { wood: 4 }, desc: 'Blocks wolves. Build a ring and hide inside.' },
    { key: '4', name: 'Spear', cost: { wood: 3, stone: 2 }, desc: 'Longer reach, +1 damage. Boars and wolves fall faster.' },
    { key: '5', name: 'Spike trap', cost: { wood: 2, stone: 1 }, desc: 'Snaps shut on the next wolf or boar that steps on it.' },
    { key: '6', name: 'Bandage', cost: { fibre: 2 }, desc: 'Press B to use one: +30 health. Fibre for blood.' },
  ],

  canAfford(cost) {
    for (const k in cost) if (Player.inv[k] < cost[k]) return false;
    return true;
  },
  pay(cost) { for (const k in cost) Player.inv[k] -= cost[k]; },

  tryCraft(index) {
    const r = this.recipes[index];
    if (!r || !this.canAfford(r.cost)) return false;
    this.pay(r.cost);
    if (index === 0) {
      const fx = Player.x + Player.face * 46, fy = Player.y + 26;
      this.fires.push({ x: fx, y: fy, born: performance.now() });
      Stats.fires++;
      Floaters.add(fx, fy - 30, 'campfire lit', '#ffb347');
    } else if (index === 1) {
      Player.inv.torch++;
      Player.torchLit = true;
      Floaters.add(Player.x, Player.y - 30, 'torch lit', '#ffb347');
    } else if (index === 2) {
      const wx = Player.x + Player.face * 52, wy = Player.y;
      this.walls.push({ x: wx, y: wy });
      Stats.walls++;
      Floaters.add(wx, wy - 26, 'wall raised', '#e8c98a');
    } else if (index === 3) {
      Player.hasSpear = true;
      Stats.spears++;
      Floaters.add(Player.x, Player.y - 30, 'spear ready', '#c8ccd4');
    } else if (index === 4) {
      const tx = Player.x + Player.face * 52, ty = Player.y + 10;
      this.traps.push({ x: tx, y: ty });
      Floaters.add(tx, ty - 24, 'trap set', '#f2c14e');
    } else {
      Player.inv.bandage++;
      Floaters.add(Player.x, Player.y - 30, 'bandage made', '#e8e0c8');
    }
    Sfx.craft();
    return true;
  },

  // Press 6 with a bandage in the pack to use one.
  useBandage() {
    if (Player.inv.bandage > 0 && Player.hp < 100) {
      Player.inv.bandage--;
      Player.hp = Math.min(100, Player.hp + 30);
      Sfx.eat();
      Floaters.add(Player.x, Player.y - 30, '+30 health', '#8ac686');
      return true;
    }
    return false;
  },

  nearFire(x, y, rad) {
    for (const f of this.fires) if (Math.hypot(x - f.x, y - f.y) < rad) return true;
    return false;
  },

  reset() { this.fires = []; this.walls = []; this.traps = []; this.menuOpen = false; },

  draw(ctx, time) {
    for (const tr of this.traps) {
      ctx.fillStyle = '#7a5a34';
      ctx.fillRect(tr.x - 16, tr.y - 4, 32, 8);
      ctx.fillStyle = '#c8ccd4';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(tr.x + i * 11 - 4, tr.y + 2);
        ctx.lineTo(tr.x + i * 11, tr.y - 10);
        ctx.lineTo(tr.x + i * 11 + 4, tr.y + 2);
        ctx.closePath(); ctx.fill();
      }
    }
    for (const w of this.walls) {
      ctx.fillStyle = '#7a5a34';
      ctx.fillRect(w.x - 26, w.y - 8, 52, 16);
      ctx.fillStyle = '#8a6a42';
      ctx.fillRect(w.x - 26, w.y - 8, 52, 5);
      ctx.strokeStyle = '#5d4426';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(w.x + i * 17, w.y - 8); ctx.lineTo(w.x + i * 17, w.y + 8); ctx.stroke();
      }
    }
    for (const f of this.fires) {
      const flick = Math.sin(time * 11 + f.x) * 3;
      ctx.fillStyle = 'rgba(255,150,50,0.16)';
      ctx.beginPath(); ctx.arc(f.x, f.y, 46 + flick, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#8d8d94';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283;
        ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * 16, f.y + Math.sin(a) * 10, 5, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = '#ff7a2a';
      ctx.beginPath();
      ctx.moveTo(f.x - 10, f.y + 4);
      ctx.quadraticCurveTo(f.x - 12, f.y - 16 - flick, f.x, f.y - 22 - flick);
      ctx.quadraticCurveTo(f.x + 12, f.y - 14 - flick, f.x + 10, f.y + 4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(f.x - 5, f.y + 4);
      ctx.quadraticCurveTo(f.x - 6, f.y - 8, f.x, f.y - 13);
      ctx.quadraticCurveTo(f.x + 6, f.y - 8, f.x + 5, f.y + 4);
      ctx.closePath(); ctx.fill();
    }
  },
};
