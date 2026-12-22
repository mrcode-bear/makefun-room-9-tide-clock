# makefun-room-9-tide-clock

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/mrcode-bear/makefun-room-9-tide-clock/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/mrcode-bear/makefun-room-9-tide-clock/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Room 9 — The Tide Clock.** A complete escape room in a single frame: a
lighthouse keeper's room on the night the light died at 9:47. One room,
three locks, and a clue hidden in plain sight — the stopped tide clock on
the wall. A brass key under the rug opens the desk drawer; the screwdriver
inside opens the vent; the spare fuse wakes the safe's keypad; the clock's
stopped hands give the code; and the rug's border — moon, wave, star —
turns the door chain's symbol dials. Everything is drawn with canvas
shapes and every sound is synthesised, so the game plays offline from its
own files with keyboard and mouse.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in (copies `game/` and `screenshots/` to `out/` and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it is built

- `game/index.html` + `game/style.css` — the page shell.
- `game/src/state.js` — the room's rules: inventory, the three-lock chain, hints.
- `game/src/room.js` — the room itself, drawn in one frame.
- `game/src/panels.js` — keypad, symbol dials, the keeper's note, the clock, dawn.
- `game/src/hud.js` — title bar, tide timer, message line, inventory shelf.
- `game/src/audio.js` — synthesised rain, clicks, beeps and clunks; no audio files.
- `game/src/main.js` — clicks, keys and the render loop.
- `main.ts` — the hand-in program; `vendor/makefun-game.ts` builds the dossier.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
