// Emberfall Hollow — the survivor: movement, health, hunger, inventory, the axe.
const Player = {
  x: 1200,
  y: 900,
  r: 14,
  hp: 100,
  hunger: 100,
  face: 1,
  moving: false,
  walk: 0,
  swing: 0,
  hurtT: 0,
  torchLit: false,
  hasSpear: false,
  inv: { wood: 0, stone: 0, berry: 0, fibre: 0, cooked: 0, torch: 0, meat: 0, bandage: 0, glowcap: 0 },
  speed: 185,

  reset() {
    this.x = 1200; this.y = 900;
    this.hp = 100; this.hunger = 100;
    this.face = 1; this.swing = 0; this.hurtT = 0; this.torchLit = false; this.hasSpear = false;
    this.inv = { wood: 0, stone: 0, berry: 0, fibre: 0, cooked: 0, torch: 0, meat: 0, bandage: 0, glowcap: 0 };
  },

  move(dx, dy, dt, walls) {
    if (dx !== 0) this.face = dx > 0 ? 1 : -1;
    this.moving = dx !== 0 || dy !== 0;
    if (!this.moving) return;
    const len = Math.hypot(dx, dy);
    const nx = this.x + (dx / len) * this.speed * dt;
    const ny = this.y + (dy / len) * this.speed * dt;
    if (!World.solidAt(nx, this.y, this.r, walls)) this.x = nx;
    if (!World.solidAt(this.x, ny, this.r, walls)) this.y = ny;
    this.x = Math.max(24, Math.min(World.w - 24, this.x));
    this.y = Math.max(24, Math.min(World.h - 24, this.y));
    this.walk += dt * 10;
  },

  hurt(amount, fromX, fromY) {
    if (this.hurtT > 0 || this.hp <= 0) return;
    this.hp = Math.max(0, this.hp - amount);
    this.hurtT = 0.6;
    Sfx.hurt();
    const dx = this.x - fromX, dy = this.y - fromY, len = Math.hypot(dx, dy) || 1;
    const nx = this.x + (dx / len) * 26, ny = this.y + (dy / len) * 26;
    if (!World.solidAt(nx, ny, this.r, Craft.walls)) { this.x = nx; this.y = ny; }
  },

  // E away from fire eats; E beside a fire cooks a berry — or raw meat — into a hot meal.
  eatOrCook() {
    if (Craft.nearFire(this.x, this.y, 110) && (this.inv.berry > 0 || this.inv.meat > 0)) {
      if (this.inv.meat > 0) { this.inv.meat--; }
      else { this.inv.berry--; }
      this.inv.cooked++;
      Stats.meals++;
      Sfx.craft();
      Floaters.add(this.x, this.y - 30, 'cooked a meal', '#f2c14e');
      return;
    }
    if (this.inv.cooked > 0) {
      this.inv.cooked--;
      this.hunger = Math.min(100, this.hunger + 55);
      this.hp = Math.min(100, this.hp + 8);
      Sfx.eat();
      Floaters.add(this.x, this.y - 30, '+55 food', '#f2c14e');
    } else if (this.inv.glowcap > 0) {
      this.inv.glowcap--;
      this.hunger = Math.min(100, this.hunger + 30);
      this.hp = Math.min(100, this.hp + 10);
      Sfx.eat();
      Floaters.add(this.x, this.y - 30, '+30 food +10 HP', '#7fe0c3');
    } else if (this.inv.meat > 0) {
      this.inv.meat--;
      this.hunger = Math.min(100, this.hunger + 12);
      Sfx.eat();
      Floaters.add(this.x, this.y - 30, '+12 food (raw)', '#c98a5e');
    } else if (this.inv.berry > 0) {
      this.inv.berry--;
      this.hunger = Math.min(100, this.hunger + 22);
      Sfx.eat();
      Floaters.add(this.x, this.y - 30, '+22 food', '#e26a7a');
    }
  },

  draw(ctx, time) {
    const bob = this.moving ? Math.sin(this.walk) * 2 : 0;
    const flash = this.hurtT > 0 && Math.floor(time * 14) % 2 === 0;
    ctx.save();
    ctx.translate(this.x, this.y + bob * 0.4);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(0, 14, 13, 5, 0, 0, 6.283); ctx.fill();
    // Cloak body.
    ctx.fillStyle = flash ? '#e8e0c8' : '#7a5a34';
    ctx.beginPath();
    ctx.moveTo(-11, 14); ctx.lineTo(-8, -6); ctx.lineTo(8, -6); ctx.lineTo(11, 14);
    ctx.closePath(); ctx.fill();
    // Hooded head.
    ctx.fillStyle = flash ? '#e8e0c8' : '#8a6a42';
    ctx.beginPath(); ctx.arc(0, -12, 9, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#f2d8a8';
    ctx.beginPath(); ctx.arc(this.face * 3, -11, 5.5, 0, 6.283); ctx.fill();
    // Axe — or the longer spear, once crafted — raised while swinging.
    const ang = this.swing > 0 ? -1.9 + (0.35 - this.swing) * 6 : -0.5;
    ctx.save();
    ctx.translate(this.face * 10, -2);
    ctx.rotate(this.face * ang);
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 3;
    if (this.hasSpear) {
      ctx.beginPath(); ctx.moveTo(-this.face * 6, 8); ctx.lineTo(this.face * 24, -16); ctx.stroke();
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath(); ctx.moveTo(this.face * 24, -22); ctx.lineTo(this.face * 32, -14); ctx.lineTo(this.face * 24, -10); ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(this.face * 14, -10); ctx.stroke();
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath(); ctx.moveTo(this.face * 14, -16); ctx.lineTo(this.face * 22, -10); ctx.lineTo(this.face * 14, -4); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // Torch glow in hand.
    if (this.torchLit) {
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(-this.face * 12, -8, 4 + Math.sin(time * 9) * 1.2, 0, 6.283); ctx.fill();
    }
    ctx.restore();
  },
};
