# Gobbler's Great Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/RianKuntul/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/RianKuntul/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A turkey escape game for make.fun's turkey-run-game-01 bounty. Gobbler the
turkey has to outrun the farmer for 1000 metres — through the farmyard, the
barn and the kitchen — to reach the forest and escape becoming Thanksgiving
dinner. The farmer chases from behind, the kitchen's oven blocks the way,
and carving knives drop from the sky.

## How it plays

- **Switch lanes** with ↑ / ↓ or W / S (or click the top / bottom half)
- **Jump** with SPACE — clean over a fence or the oven for a +50 CLOSE! bonus
- **Dash** with SHIFT or a mouse click — a burst of speed that buys room
  from the farmer
- **Corn** is +100 and pushes the farmer back; a rare **golden corn** is
  +500. Three feathers are your lives: a hit costs one and lets the farmer
  gain. If he catches up, you're dinner.
- Reach 1000 m and Gobbler is free. P pauses, M mutes. Sound is
  synthesized WebAudio — no audio files, no network.

The run gets faster and busier as the stages change: FARMYARD, BARN,
KITCHEN (ovens everywhere, pans overhead), FOREST EDGE.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080. `game/` is plain static files — no build
step, no network request.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library. The four screenshots under `screenshots/` are
real renders of the game in a headless browser: title, farmyard run,
kitchen run, caught — staged by `game/src/shots.js`, which replays the real
rules with an autopilot from a fixed seed (`?shot=start|play|kitchen|end`).

## Layout

- `game/index.html` — the page, one canvas
- `game/src/config.js` — tuning: lanes, speeds, stages, spawn weights
- `game/src/random.js` — the seeded RNG behind every run and screenshot
- `game/src/world.js` — the simulation: turkey, farmer, hazards, scoring
- `game/src/render.js` — all the art, drawn on canvas: farm, turkey,
  farmer, oven, knives, HUD, title / caught / escaped screens
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized WebAudio: gobbles, chirps, jingles
- `game/src/shots.js` — the deterministic screenshot scenes
- `game/src/main.js` — the frame loop and the screens
- `main.ts` — the hand-in program; `serve.ts` — a tiny local static server
