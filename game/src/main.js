// Emberfall Hollow — the loop: input, camera, update, draw. Also reads ?shot=
// (day | night | craft | dusk) to stage a fixed state for a screenshot.
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const Game = {
  vw: 0,
  vh: 0,
  cam: { x: 0, y: 0 },
  zoom: 1,
  keys: {},
  mouse: { x: 0, y: 0, down: false },
  paused: false,
  over: false,
  won: false,
  toast: '',
  toastT: 0,
  time: 0,
  wolvesSpawnedNight: 0,
  shot: null,
};

function resize() {
  Game.vw = window.innerWidth;
  Game.vh = window.innerHeight;
  canvas.width = Game.vw;
  canvas.height = Game.vh;
}
window.addEventListener('resize', resize);
resize();

function showToast(text, secs) {
  Game.toast = text;
  Game.toastT = secs === undefined ? 4 : secs;
}

function newGame() {
  World.scatter();
  Player.reset();
  Craft.reset();
  Threat.reset();
  DayNight.reset();
  Goals.reset();
  Game.over = false;
  Game.paused = false;
  Game.won = false;
  Game.wolvesSpawnedNight = 0;
  Threat.spawnBoars(2);
  showToast('Goal: chop 3 wood, light a fire before nightfall.', 5);
}

function applyShot(shot) {
  Game.shot = shot;
  if (shot === 'night') {
    DayNight.t = 0.82;
    Player.inv.wood = 6; Player.inv.stone = 4; Player.inv.berry = 3; Player.inv.fibre = 2;
    Player.inv.meat = 2; Player.inv.bandage = 1; Player.hasSpear = true;
    Player.torchLit = true;
    Craft.fires.push({ x: Player.x + 60, y: Player.y + 30, born: performance.now() });
    Craft.traps.push({ x: Player.x + 130, y: Player.y + 90 });
    Threat.spawnForNight(3);
    // Stage the wolves just outside the firelight, clearly in frame and closing in.
    // The first is the scarred alpha, bigger and bolder than the pack.
    const spots = [[-280, -150], [300, 130], [-150, 300]];
    Threat.wolves.forEach((w, i) => {
      w.x = Player.x + spots[i][0];
      w.y = Player.y + spots[i][1];
    });
    if (Threat.wolves[0]) {
      Threat.wolves[0].alpha = true;
      Threat.wolves[0].hp = 6; Threat.wolves[0].dmg = 14;
    }
    // Two bats fluttering in, and a glowcap mushroom glowing near the fire.
    Threat.bats.push(
      { x: Player.x - 220, y: Player.y - 140, hp: 1, speed: 150, dmg: 5, atk: 0, phase: 0.5, wob: 0.8 },
      { x: Player.x + 210, y: Player.y + 110, hp: 1, speed: 150, dmg: 5, atk: 0, phase: 2.1, wob: 0.7 },
    );
    World.glowcaps.push({ x: Player.x - 170, y: Player.y + 180, ph: 1.0 });
    showToast('', 0);
  } else if (shot === 'craft') {
    DayNight.t = 0.3;
    Player.inv.wood = 8; Player.inv.stone = 5; Player.inv.berry = 4; Player.inv.fibre = 3; Player.inv.cooked = 2;
    Player.inv.meat = 2; Player.inv.bandage = 1; Player.inv.glowcap = 1; Player.hasSpear = true;
    Craft.menuOpen = true;
    showToast('', 0);
  } else if (shot === 'dusk') {
    DayNight.t = 0.62;
    Game.zoom = 0.72;
    Player.inv.wood = 4; Player.inv.stone = 2; Player.inv.berry = 2;
    Craft.fires.push({ x: Player.x + 90, y: Player.y + 40, born: performance.now() });
    Threat.bats.push({ x: Player.x - 260, y: Player.y - 180, hp: 1, speed: 150, dmg: 5, atk: 0, phase: 1.3, wob: 0.9 });
    Threat.boars.push({
      x: Player.x + 220, y: Player.y + 130, hp: 4, speed: 68,
      dir: 2.4, dirT: 3, state: 'wander', stateT: 0, cx: 0, cy: 0,
      atk: 0, kx: 0, ky: 0, phase: 1.2,
    });
    showToast('', 0);
  } else {
    DayNight.t = 0.22;
    Player.inv.wood = 2;
    Threat.boars.push({
      x: Player.x + 260, y: Player.y - 110, hp: 4, speed: 68,
      dir: 0.6, dirT: 3, state: 'wander', stateT: 0, cx: 0, cy: 0,
      atk: 0, kx: 0, ky: 0, phase: 0.4,
    });
    showToast('', 0);
  }
}

window.addEventListener('keydown', (e) => {
  Sfx.ensure();
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { Game.paused = !Game.paused; return; }
  if ((Game.over || Game.won) && (e.key === 'r' || e.key === 'R')) { newGame(); return; }
  if (Game.paused || Game.over || Game.won) return;
  Game.keys[e.key.toLowerCase()] = true;
  if (e.key === 'e' || e.key === 'E') Player.eatOrCook();
  if (e.key === 'b' || e.key === 'B') Craft.useBandage();
  if (e.key === 'c' || e.key === 'C') Craft.menuOpen = !Craft.menuOpen;
  if (e.key === '1') Craft.tryCraft(0);
  if (e.key === '2') Craft.tryCraft(1);
  if (e.key === '3') Craft.tryCraft(2);
  if (e.key === '4') Craft.tryCraft(3);
  if (e.key === '5') Craft.tryCraft(4);
  if (e.key === '6') Craft.tryCraft(5);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
});
window.addEventListener('keyup', (e) => { Game.keys[e.key.toLowerCase()] = false; });

canvas.addEventListener('mousedown', (e) => {
  Sfx.ensure();
  if (Game.paused || Game.over) return;
  const wx = Game.cam.x + e.clientX / Game.zoom;
  const wy = Game.cam.y + e.clientY / Game.zoom;
  Gather.attempt(wx, wy);
});
canvas.addEventListener('mousemove', (e) => { Game.mouse.x = e.clientX; Game.mouse.y = e.clientY; });

function update(dt) {
  Game.time += dt;
  if (Player.swing > 0) Player.swing -= dt;
  if (Player.hurtT > 0) Player.hurtT -= dt;
  if (Game.toastT > 0) Game.toastT -= dt;

  let dx = 0, dy = 0;
  if (Game.keys['w'] || Game.keys['arrowup']) dy -= 1;
  if (Game.keys['s'] || Game.keys['arrowdown']) dy += 1;
  if (Game.keys['a'] || Game.keys['arrowleft']) dx -= 1;
  if (Game.keys['d'] || Game.keys['arrowright']) dx += 1;
  Player.move(dx, dy, dt, Craft.walls);

  const wasNight = DayNight.isNight();
  DayNight.update(dt);
  if (DayNight.isNight() && !wasNight) {
    Threat.spawnForNight(2 + DayNight.day);
    Game.wolvesSpawnedNight = DayNight.day;
    showToast('Night falls — wolves and bats are out. Stay near the fire.', 4);
  }
  if (!DayNight.isNight() && wasNight) {
    showToast('Dawn breaks. Day ' + DayNight.day + ' — gather while you can.', 4);
    if (Threat.boars.length < 3) Threat.spawnBoars(3 - Threat.boars.length);
    // Fresh glowcaps sprout with the dawn, so the night harvest renews.
    if (World.glowcaps.length < 6) World.spawnGlowcaps(2);
  }

  // Hunger drains; an empty belly eats health. Firelight slowly mends you.
  Player.hunger = Math.max(0, Player.hunger - dt * 0.7);
  if (Player.hunger <= 0) Player.hp = Math.max(0, Player.hp - dt * 1.6);
  if (Craft.nearFire(Player.x, Player.y, 150)) Player.hp = Math.min(100, Player.hp + dt * 1.4);
  if (Player.hp <= 0) Game.over = true;

  // Quests complete as their conditions are met; finishing all seven wins the game.
  Goals.check();
  if (Goals.allDone() && !Game.won) {
    Game.won = true;
    Sfx.chime();
  }

  for (const b of World.bushes) {
    if (b.berries < 3) {
      b.regrow -= dt;
      if (b.regrow <= 0) { b.berries++; b.regrow = 25; }
    }
  }
  Threat.update(dt, Game.time);
  Gather.update(dt);
  Floaters.update(dt);

  const vw = Game.vw / Game.zoom, vh = Game.vh / Game.zoom;
  Game.cam.x = Math.max(0, Math.min(World.w - vw, Player.x - vw / 2));
  Game.cam.y = Math.max(0, Math.min(World.h - vh, Player.y - vh / 2));
}

function draw() {
  const vw = Game.vw, vh = Game.vh;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, vw, vh);
  ctx.setTransform(Game.zoom, 0, 0, Game.zoom, -Game.cam.x * Game.zoom, -Game.cam.y * Game.zoom);
  const cam = { x: Game.cam.x, y: Game.cam.y };
  const viewW = vw / Game.zoom, viewH = vh / Game.zoom;
  World.drawGround(ctx, cam, viewW, viewH);

  // Y-sorted drawables: trees, rocks, bushes, walls, fires, player, wolves.
  const items = [];
  for (const t of World.trees) items.push({ y: t.y, fn: () => World.drawTree(ctx, t, Game.time) });
  for (const k of World.rocks) items.push({ y: k.y, fn: () => World.drawRock(ctx, k) });
  for (const b of World.bushes) items.push({ y: b.y, fn: () => World.drawBush(ctx, b) });
  items.push({ y: Player.y, fn: () => Player.draw(ctx, Game.time) });
  for (const w of Threat.wolves) items.push({ y: w.y, fn: () => {} });
  items.sort((a, b) => a.y - b.y);
  Craft.draw(ctx, Game.time);
  for (const it of items) it.fn();
  Threat.draw(ctx, Game.time);
  Gather.draw(ctx);
  Floaters.draw(ctx);

  // Night darkness, with light pools around fires, the torch and the player.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const lights = [{ x: Player.x, y: Player.y, r: Player.torchLit ? 150 : 70 }];
  for (const f of Craft.fires) lights.push({ x: f.x, y: f.y, r: 250 });
  DayNight.drawDarkness(ctx, vw, vh, { x: 0, y: 0 }, lights.map((l) => ({ x: (l.x - Game.cam.x) * Game.zoom, y: (l.y - Game.cam.y) * Game.zoom, r: l.r * Game.zoom })));
  // Fireflies glow above the dark.
  World.drawFireflies(ctx, Game.cam, vw, vh, Game.time, DayNight.darkness());

  Hud.draw(ctx, vw, vh, Game);
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!Game.paused && !Game.over && !Game.won) update(dt);
  draw();
  requestAnimationFrame(loop);
}

const params = new URLSearchParams(location.search);
newGame();
applyShot(params.get('shot') || 'day');
requestAnimationFrame(loop);
