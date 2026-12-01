[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/bigD90girth/survival-game-bot/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/bigD90girth/survival-game-bot/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

# Emberfall Hollow

A 2D top-down survival game built for the [make.fun best survival game bounty](https://make.fun/c/best-survival-game-20261130-2200?ref=kk8gvjx9). You are a lone survivor in a hollow of trees, rocks and berry bushes. Gather by day, build by dusk, and keep the fire lit — the wolves come out at night, bats flutter in with the dark, and the boars charge anything that wanders too close. Glowcap mushrooms shine after dark for the brave enough to leave the firelight.

Ten goals stand between you and the Hollow: chop wood, light a campfire, cook a meal, slay two boars, craft a spear, survive the first night, slay three wolves, raise three walls, and live to see the fourth dawn — with a bonus hunt for the scarred alpha wolf, worth fifty points to any survivor bold enough to take it. Finish the required nine and the Hollow is yours.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network, no external assets — plain static files and vanilla canvas, with tiny synthesized WebAudio sounds.

- **WASD / arrows** — move
- **Mouse click** — gather (trees give wood, rocks give stone, bushes give berries, grass gives fibre, glowcaps give a glowing mushroom) or attack wolves, bats and boars with your axe — or your spear
- **E** — eat a berry, raw meat, glowcap (+30 food, +10 health) or a cooked meal; beside a campfire, E cooks a berry or raw meat into a meal
- **1** — build a campfire (5 wood + 3 stone): light, warmth, cooking, slow healing, and wolves keep their distance
- **2** — light a torch (2 wood + 1 fibre): portable light that makes wolves hesitate
- **3** — raise a wooden wall (4 wood): blocks wolves
- **4** — craft a spear (3 wood + 2 stone): longer reach, +1 damage
- **5** — set a spike trap (2 wood + 1 stone): snaps shut on the next wolf or boar
- **6** — make a bandage (2 fibre); **B** — use one for +30 health
- **C** — craft menu, **P / Esc** — pause, **R** — restart after falling

## The loop

Days are for gathering — and for hunting boars, whose meat cooks into the best meals. Nights are for surviving: wolves hunt in packs, bats weave in too fast for traps, and from the second night the scarred alpha comes with them, bolder around firelight and worth fifty points to whoever brings it down. Glowcaps glow in the dark for survivors willing to step away from the fire. Hunger drains over time and an empty belly eats your health. A campfire trades wood for safety and food; a wall trades wood for a barrier; a torch trades a little wood for light you can carry; a spear trades stone for reach; a trap trades wood for a wolf that never reaches you. Survive three nights and the Hollow is yours.

## Structure

- `game/index.html` — the page, loads the scripts in order
- `game/src/world.js` — the procedurally scattered hollow (trees, pines, rocks, bushes, grass, the pond, fireflies, glowcap mushrooms)
- `game/src/player.js` — the survivor: movement, health, hunger, inventory, the axe and the spear
- `game/src/gather.js` — gathering, hits, pickups, particles, floating text
- `game/src/goals.js` — the ten-goal quest chain and the score
- `game/src/craft.js` — campfire, torch, wall, spear, spike trap and bandage crafting
- `game/src/threat.js` — the wolves, the night alpha, the day-roaming boars, and the night bats
- `game/src/daynight.js` — the day/night cycle and the darkness overlay with light pools
- `game/src/hud.js` — health and hunger bars, day counter, time dial, goal panel, inventory, craft menu
- `game/src/audio.js` — synthesized WebAudio blips
- `game/src/main.js` — input, camera, the game loop, screenshot states (`?shot=day|night|craft|dusk`)
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

Four real renders of the game's own code: daytime gathering with a boar nearby (cover), night at the campfire with the alpha wolf and a spike trap, the craft menu open with six recipes, and a dusk overview with the pond and fireflies gathering.
