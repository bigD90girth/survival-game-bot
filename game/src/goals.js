// Emberfall Hollow — objectives: a short quest chain that gives the first
// minutes purpose, a score to chase, and a win: survive three nights.
const Stats = { wood: 0, kills: 0, boars: 0, meals: 0, fires: 0, walls: 0 };

const Goals = {
  list: [
    { id: 'wood', text: 'Chop 3 wood', prog: () => Math.min(3, Stats.wood) + '/3', done: false, check: () => Stats.wood >= 3 },
    { id: 'fire', text: 'Light a campfire', prog: () => '', done: false, check: () => Stats.fires >= 1 },
    { id: 'meal', text: 'Cook a meal at the fire', prog: () => '', done: false, check: () => Stats.meals >= 1 },
    { id: 'night1', text: 'Survive Night 1', prog: () => 'day ' + DayNight.day, done: false, check: () => DayNight.day >= 2 },
    { id: 'wolves', text: 'Slay 3 wolves', prog: () => Math.min(3, Stats.kills) + '/3', done: false, check: () => Stats.kills >= 3 },
    { id: 'walls', text: 'Raise 3 wooden walls', prog: () => Math.min(3, Stats.walls) + '/3', done: false, check: () => Stats.walls >= 3 },
    { id: 'night3', text: 'Survive Night 3', prog: () => 'day ' + DayNight.day, done: false, check: () => DayNight.day >= 4 },
  ],

  reset() {
    Stats.wood = 0; Stats.kills = 0; Stats.boars = 0;
    Stats.meals = 0; Stats.fires = 0; Stats.walls = 0;
    for (const g of this.list) g.done = false;
  },

  current() {
    for (const g of this.list) if (!g.done) return g;
    return null;
  },

  doneCount() { return this.list.filter((g) => g.done).length; },
  allDone() { return this.doneCount() === this.list.length; },

  score() {
    return (DayNight.day - 1) * 100 + Stats.kills * 10 + Stats.boars * 15 + Stats.meals * 5;
  },

  // Call every update: complete any goal whose condition just became true.
  check() {
    for (const g of this.list) {
      if (!g.done && g.check()) {
        g.done = true;
        Sfx.chime();
        const next = this.current();
        if (next) showToast('Goal done: ' + g.text + '  ·  next: ' + next.text, 4);
        else showToast('Every goal done — the Hollow is yours!', 5);
      }
    }
  },
};
