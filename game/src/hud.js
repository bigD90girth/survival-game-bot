// Emberfall Hollow — the HUD: health and hunger bars, day counter, time dial,
// nine inventory slots and the craft menu, all in the hollow's own wood-and-cream style.
const Hud = {
  slots: [
    { key: 'wood', name: 'Wood', color: '#a9804e' },
    { key: 'stone', name: 'Stone', color: '#9a9aa2' },
    { key: 'berry', name: 'Berry', color: '#d63a4e' },
    { key: 'fibre', name: 'Fibre', color: '#8aa860' },
    { key: 'cooked', name: 'Meal', color: '#f2c14e' },
    { key: 'torch', name: 'Torch', color: '#ffb347' },
    { key: 'meat', name: 'Meat', color: '#c98a5e' },
    { key: 'bandage', name: 'Bandage', color: '#e8e0c8' },
    { key: 'glowcap', name: 'Glow', color: '#7fe0c3' },
  ],

  panel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(24,20,14,0.78)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  },

  bar(ctx, x, y, w, h, frac, fill, label) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = fill;
    ctx.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * Math.max(0, Math.min(1, frac))), h - 4);
    ctx.fillStyle = '#f5ecd7';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 6, y + h - 5);
  },

  drawIcon(ctx, slot, x, y) {
    if (slot.key === 'wood') {
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x + 4, y + 8, 20, 7);
      ctx.fillStyle = '#a9804e'; ctx.fillRect(x + 4, y + 8, 20, 3);
    } else if (slot.key === 'stone') {
      ctx.fillStyle = '#8d8d94';
      ctx.beginPath(); ctx.arc(x + 14, y + 14, 9, 0, 6.283); ctx.fill();
    } else if (slot.key === 'berry') {
      ctx.fillStyle = '#d63a4e';
      ctx.beginPath(); ctx.arc(x + 10, y + 14, 5, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 19, y + 12, 5, 0, 6.283); ctx.fill();
    } else if (slot.key === 'fibre') {
      ctx.strokeStyle = '#8aa860'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 20); ctx.lineTo(x + 10, y + 8);
      ctx.moveTo(x + 14, y + 20); ctx.lineTo(x + 14, y + 6);
      ctx.moveTo(x + 20, y + 20); ctx.lineTo(x + 18, y + 8);
      ctx.stroke();
    } else if (slot.key === 'cooked') {
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath(); ctx.arc(x + 14, y + 13, 8, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#c98a2e';
      ctx.beginPath(); ctx.arc(x + 14, y + 13, 4, 0, 6.283); ctx.fill();
    } else if (slot.key === 'meat') {
      ctx.fillStyle = '#c98a5e';
      ctx.beginPath(); ctx.ellipse(x + 14, y + 14, 10, 7, 0.3, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#8a5a34';
      ctx.beginPath(); ctx.ellipse(x + 14, y + 13, 5, 3, 0.3, 0, 6.283); ctx.fill();
    } else if (slot.key === 'bandage') {
      ctx.fillStyle = '#e8e0c8';
      ctx.fillRect(x + 6, y + 10, 16, 8);
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 14, y + 12); ctx.lineTo(x + 14, y + 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 12, y + 14); ctx.lineTo(x + 16, y + 14); ctx.stroke();
      ctx.fillStyle = '#e8e0c8';
      ctx.fillRect(x + 6, y + 20, 16, 8);
    } else if (slot.key === 'glowcap') {
      ctx.fillStyle = '#e8e0c8';
      ctx.fillRect(x + 12, y + 16, 4, 9);
      ctx.fillStyle = '#7fe0c3';
      ctx.beginPath(); ctx.arc(x + 14, y + 15, 8, Math.PI, 0); ctx.fill();
    } else {
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(x + 14, y + 10, 6, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x + 12, y + 14, 4, 10);
    }
  },

  draw(ctx, vw, vh, state) {
    const p = Player;
    // Top-left: vitals.
    this.panel(ctx, 12, 12, 230, 66);
    ctx.fillStyle = '#f5ecd7';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('EMBERFALL HOLLOW', 22, 30);
    this.bar(ctx, 22, 38, 210, 14, p.hp / 100, '#c0392b', 'HP ' + Math.ceil(p.hp));
    this.bar(ctx, 22, 56, 210, 14, p.hunger / 100, '#d6892e', 'HUNGER ' + Math.ceil(p.hunger));

    // Goal panel: the current quest, its progress, and the score.
    const goal = Goals.current();
    this.panel(ctx, 12, 86, 230, 54);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('GOAL ' + Goals.doneCount() + '/' + Goals.list.length + '   ·   SCORE ' + Goals.score(), 22, 104);
    ctx.fillStyle = '#f5ecd7';
    ctx.font = '12px sans-serif';
    if (goal) {
      ctx.fillText(goal.text + (goal.prog() ? '  (' + goal.prog() + ')' : ''), 22, 124);
    } else {
      ctx.fillText('Every goal done — the Hollow is yours!', 22, 124);
    }

    // Top-centre: day counter + time dial.
    this.panel(ctx, vw / 2 - 90, 12, 180, 66);
    ctx.fillStyle = '#f5ecd7';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DAY ' + DayNight.day, vw / 2, 32);
    const cx = vw / 2, cy = 58, r = 13;
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.stroke();
    const a = Math.PI + DayNight.dialPos() * Math.PI;
    const mx = cx + Math.cos(a) * r, my = cy + Math.sin(a) * r;
    ctx.fillStyle = DayNight.isNight() ? '#e8e4f0' : '#ffd23e';
    ctx.beginPath(); ctx.arc(mx, my, 6, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#f5ecd7';
    ctx.font = '11px sans-serif';
    ctx.fillText(DayNight.phase().toUpperCase(), vw / 2, 76 + 0);
    ctx.fillText(DayNight.phase().toUpperCase(), vw / 2, 76);

    // Top-right: inventory, one slot per resource.
    const iw = this.slots.length * 46 + 12;
    this.panel(ctx, vw - iw - 12, 12, iw, 66);
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i];
      const x = vw - iw - 12 + 6 + i * 46, y = 18;
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(x, y, 40, 40);
      ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, 39, 39);
      this.drawIcon(ctx, s, x + 6, y + 6);
      ctx.fillStyle = '#f5ecd7';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(String(p.inv[s.key]), x + 37, y + 37);
      ctx.font = '9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.name.toUpperCase(), x + 20, y + 52);
    }

    // Bottom: controls.
    ctx.fillStyle = 'rgba(24,20,14,0.72)';
    ctx.fillRect(12, vh - 30, 820, 20);
    ctx.fillStyle = '#f5ecd7';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('WASD move   Click gather / attack   E eat or cook   1 campfire  2 torch  3 wall  4 spear  5 trap  6 bandage  B use bandage   C craft   P pause', 20, vh - 16);

    // Craft menu.
    if (Craft.menuOpen) {
      const mw = 430, mh = 30 + Craft.recipes.length * 52;
      const mx = vw / 2 - mw / 2, my = vh / 2 - mh / 2;
      this.panel(ctx, mx, my, mw, mh);
      ctx.fillStyle = '#f5ecd7';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('CRAFT  (press 1 – 6, C to close)', mx + 14, my + 22);
      Craft.recipes.forEach((rc, i) => {
        const y = my + 34 + i * 52;
        const ok = Craft.canAfford(rc.cost);
        ctx.fillStyle = ok ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.25)';
        ctx.fillRect(mx + 10, y, mw - 20, 44);
        ctx.fillStyle = ok ? '#f5ecd7' : '#9a8f7a';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText((i + 1) + '  ' + rc.name, mx + 20, y + 17);
        ctx.font = '11px sans-serif';
        ctx.fillText(rc.desc, mx + 20, y + 33);
        const cost = Object.entries(rc.cost).map(([k, v]) => v + ' ' + k).join(' + ');
        ctx.textAlign = 'right';
        ctx.fillText(cost, mx + mw - 20, y + 17);
        ctx.textAlign = 'left';
      });
    }

    // Toasts.
    if (state.toastT > 0) {
      ctx.globalAlpha = Math.min(1, state.toastT);
      ctx.fillStyle = 'rgba(24,20,14,0.85)';
      const tw = 420;
      ctx.fillRect(vw / 2 - tw / 2, vh - 78, tw, 30);
      ctx.fillStyle = '#f5ecd7';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.toast, vw / 2, vh - 58);
      ctx.globalAlpha = 1;
    }

    // Pause, victory and game-over overlays.
    if (state.won) {
      ctx.fillStyle = 'rgba(10,8,6,0.72)';
      ctx.fillRect(0, 0, vw, vh);
      ctx.fillStyle = '#f2c14e';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE HOLLOW IS YOURS', vw / 2, vh / 2 - 10);
      ctx.fillStyle = '#f5ecd7';
      ctx.font = '16px sans-serif';
      ctx.fillText('Three nights survived  ·  score ' + Goals.score() + '  ·  press R to play again', vw / 2, vh / 2 + 24);
    } else if (state.over) {
      ctx.fillStyle = 'rgba(10,8,6,0.72)';
      ctx.fillRect(0, 0, vw, vh);
      ctx.fillStyle = '#f5ecd7';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE HOLLOW TOOK YOU', vw / 2, vh / 2 - 10);
      ctx.font = '16px sans-serif';
      ctx.fillText('You survived ' + (DayNight.day - 1) + ' day' + (DayNight.day - 1 === 1 ? '' : 's') + '  ·  press R to try again', vw / 2, vh / 2 + 24);
    } else if (state.paused) {
      ctx.fillStyle = 'rgba(10,8,6,0.55)';
      ctx.fillRect(0, 0, vw, vh);
      ctx.fillStyle = '#f5ecd7';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', vw / 2, vh / 2);
      ctx.font = '14px sans-serif';
      ctx.fillText('press P to continue', vw / 2, vh / 2 + 26);
    }
  },
};
