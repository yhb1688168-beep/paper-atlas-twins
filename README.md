# Paper Atlas Twins — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yhb1688168-beep/paper-atlas-twins/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yhb1688168-beep/paper-atlas-twins/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

Four hand-painted picture pairs from a paper atlas — a sunflower farm with a
windmill, a coral reef visited by a letter-carrying submarine, a cable-car
station at dusk, and a camel caravan resting at a desert oasis. Each pair
hides **9 differences**: a vanished cloud, a repainted gondola, a turtle with
a brand-new shell spot, a lantern gone out…

![Cover: the sunflower farm mid-game, four differences ringed, five to go](screenshots/1-cover.jpg)

## How to play

- **Click either picture** where you spot a difference. Found differences get
  numbered green rings on *both* pictures, and the big counter tracks how
  many are still to go.
- A **magnifier lens** follows your mouse on both pictures at once.
- **3 hints per scene** (pulsing gold ring, −50 points), a timer racing the
  scene's par, streak bonuses for finds in a row, −30 for a wrong click.
- Finish a scene for a grade from **S to C** with stars and a speed bonus.
- Keyboard: arrows / WASD move a cursor mirrored on both pictures,
  Enter/Space clicks, H asks for a hint.
- Synthesised WebAudio sounds (find chime ladder, miss thud, win arpeggio)
  with a mute toggle. No assets, no network — everything is drawn in code.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or just open `game/index.html` in a desktop browser. Screenshot states are
deterministic via `?shot=cover|reef|alpine|win`.

## Layout

- `game/index.html` — page, HUD and styling
- `game/src/art.js` — the four painted scenes and their difference lists
- `game/src/game.js` — clicking, scoring, hints, lens, sounds, win flow
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and writes
  `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — make.fun kit library, copied unchanged
- `screenshots/` — four real renders of the game (cover first)

MIT licensed. Built for the make.fun spot-the-difference competition.
