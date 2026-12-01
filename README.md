[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/bigD90girth/survival-game-bot/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/bigD90girth/survival-game-bot/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

# Emberfall Hollow

A 2D top-down survival game built for the [make.fun best survival game bounty](https://make.fun/c/best-survival-game-20261130-2200?ref=kk8gvjx9). You are a lone survivor in a hollow of trees, rocks and berry bushes. Gather by day, build by dusk, and keep the fire lit — the wolves come out at night.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network, no external assets — plain static files and vanilla canvas, with tiny synthesized WebAudio sounds.

- **WASD / arrows** — move
- **Mouse click** — gather (trees give wood, rocks give stone, bushes give berries, grass gives fibre) or attack wolves with your axe
- **E** — eat a berry or a cooked meal; beside a campfire, E cooks a berry into a meal
- **1** — build a campfire (5 wood + 3 stone): light, warmth, cooking, slow healing, and wolves keep their distance
- **2** — light a torch (2 wood + 1 fibre): portable light that makes wolves hesitate
- **3** — raise a wooden wall (4 wood): blocks wolves
- **C** — craft menu, **P / Esc** — pause, **R** — restart after falling

## The loop

Days are for gathering; nights are for surviving. Hunger drains over time and an empty belly eats your health. A campfire trades wood for safety and food; a wall trades wood for a barrier; a torch trades a little wood for light you can carry. Wolves hunt at night, circle outside firelight, and charge anything unlit. Survive as many days as you can.

## Structure

- `game/index.html` — the page, loads the scripts in order
- `game/src/world.js` — the procedurally scattered hollow (trees, rocks, bushes, grass)
- `game/src/player.js` — the survivor: movement, health, hunger, inventory, the axe
- `game/src/gather.js` — gathering, hits, pickups, particles, floating text
- `game/src/craft.js` — campfire, torch and wall crafting
- `game/src/threat.js` — the wolves and how firelight holds them off
- `game/src/daynight.js` — the day/night cycle and the darkness overlay with light pools
- `game/src/hud.js` — health and hunger bars, day counter, time dial, inventory, craft menu
- `game/src/audio.js` — synthesized WebAudio blips
- `game/src/main.js` — input, camera, the game loop, screenshot states (`?shot=day|night|craft|dusk`)
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

Four real renders of the game's own code: daytime gathering (cover), night at the campfire with wolves closing in, the craft menu open, and a dusk overview.
