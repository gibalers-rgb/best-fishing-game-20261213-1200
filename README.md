[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/gibalers-rgb/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/gibalers-rgb/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Dawnwater Angler

One dawn. Twelve casts. A lake full of legends.

You fish a misty mountain lake at first light: pine shoreline, sun glitter
on the water, a lantern on the dock, and fish shadows cruising under the
surface. Every cast is a small drama — charge the throw, watch the bobber,
strike the instant it dives, then fight the fish home on a tension meter
that punishes greed. Land it and the catch card tells you what the day is
worth; spend the coins in the tackle shop and go back out for something
rarer.

## How to play

- **Aim** — move the mouse; the ring marks your landing spot.
- **Cast** — hold **click** or **Space** to charge the power meter, release
  to throw. Deep water (the white marker) is where rare fish cruise.
- **Hook** — a shadow circles your bobber, then it dives: click the moment
  the timing ring closes for a **PERFECT** hook (+15 coins, tired fish).
  Too slow and the bait is stolen.
- **Reel** — hold to reel, release to cool off. Keep the needle in the
  green tension zone to gain line fast; pin it in the red and the line
  snaps, let it go slack too long and the fish slips the hook. Fish surge
  without warning — ease off or pay for it.
- **Shop (B)** — three upgrade tracks, five levels each: rod (cast reach +
  reel speed), line (wider safe zone, harder to snap), bait (faster bites,
  rarer fish).
- **Log (L)** — every fish caught, its weight, and the running value of
  the day, plus three day quests (5 fish / 1 Rare+ / over 4 kg).
- **P** pause, **M** mute, **H** help, **R** new day. Arrow keys aim too.

## Features

- 13 original species across Common / Rare / Epic / Legendary, each with
  its own colours, weight range, fight strength and coin value — from the
  Pebble Minnow to the Moonfin Leviathan.
- Full loop: aim → power cast → shadow approach → bite timing → tension
  fight with surges, stamina, snap and slack failures → catch card →
  shop/log → end-of-day score with a 3-star rating.
- Procedural dawn scene on canvas: gradient sky, sun halo and glitter
  path, layered ridges, pine shoreline, mist, lily pads, birds, ripples,
  splash particles, screen shake and a rod that bends under load.
- Synthesized WebAudio sound (cast, splash, bite plip, reel clicks, surge,
  snap, catch jingles by rarity) — no audio files, no network, no assets.
- Deterministic screenshot poses via `?shot=start|reel|catch|shop&seed=1`
  (see `shots.json`).

## Run it

```sh
node serve.ts            # play at http://localhost:8080
MAKEFUN_OUTPUT_DIR=/tmp/fishing-out node main.ts   # hand-in dry run
```

## Source layout

- `game/index.html` — page shell and canvas.
- `game/src/main.js` — game state, input, and the fishing loop simulation.
- `game/src/render.js` — all drawing: lake scene, angler, fish, HUD,
  catch card, shop and log panels.
- `game/src/config.js` — species table, rarity weights, shop tracks, quests.
- `game/src/audio.js` — synthesized WebAudio sound effects.
- `game/src/shots.js` — deterministic screenshot poses.
- `main.ts` — copies `game/` + `screenshots/` to the output directory and
  writes `dossier.json` via the vendored kit library.
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.
- `serve.ts` — tiny static server for local play.

MIT licensed.
