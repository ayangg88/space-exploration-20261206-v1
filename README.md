# Starfall Survey — Chart the Veridian Reach

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/ayangg88/space-exploration-20261206-v1/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/ayangg88/space-exploration-20261206-v1/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

An original space exploration game for the [make.fun best-space-exploration-game bounty](https://make.fun/c/best-space-exploration-game-20261204-1200) ($175, top 50 paid). Pilot the survey skiff **SSV Kestrel** across the Veridian Reach: scan all 8 worlds, gather ore, investigate strange signals, mind your fuel — and make it home before the 8:00 mission clock runs out.

Referral code: `ye9vf8mj`

## The game

- **A map worth crossing** — eight hand-placed worlds (lava Emberfall, ocean Thale, jungle Virelle, ice Duskmere, desert Pyrrhos, ringed gas giant Nymeria, crystal Ostryn, ash Varkesh), home station Hearthgate, a diagonal asteroid belt, 24 ore crystals and 6 anomaly sites, all on one seeded, deterministic star map.
- **Fuel and time are the decisions** — thrust burns fuel, docking at Hearthgate refuels you, and the clock never stops. A far world is only worth it if you can afford the trip back.
- **Discoveries change the next move** — scanning a world (E, in range) logs its resource in the discovery log and pays credits; anomalies pay more; ore crystals are worth the detour.
- **Feel** — thrust and drift with inertia, a faint planetary tug, asteroid bumps that cost hull, a scan ring that answers, and a discovery banner that lands with a chime.
- **Win / lose** — chart all 8 worlds for CHART COMPLETE with a time + hull bonus; run out of fuel adrift, break the hull, or let the clock hit zero and the mission is lost. Press R to fly again.

## How to play

Serve `game/` and open it in a desktop browser (no network, no build step):

```sh
node serve.ts
# open http://localhost:8080
```

| Control | Action |
|---|---|
| WASD / arrow keys | Thrust (burns fuel) |
| Mouse click | Set course — click a planet to fly to it, anywhere else for a waypoint |
| E | Scan a world / investigate an anomaly (in range) |
| Space | Brake |
| P | Pause |
| R | Restart the mission |
| M | Mute |

The HUD shows fuel, hull, ore hauled, credits, worlds surveyed (n/8), time left and score. The discovery log (right) records every find with its mission-clock time, and the star map (bottom left) tracks the ship, the worlds and the station.

## Screenshots

Four real renders of the game's own code, taken in headless Chrome at 1280×800:

1. `1-flight.jpg` (cover) — mid-flight near Nymeria: HUD, discovery log, star map and autopilot course.
2. `2-title.jpg` — the title screen over the drifting Reach.
3. `3-discovery.jpg` — the moment a scan of Thale lands: discovery banner, log entry, scan ring.
4. `4-complete.jpg` — CHART COMPLETE: all 8 worlds surveyed, final stats.

The `?shot=` states (`title`, `flight`, `discovery`, `complete`) reproduce these scenes deterministically from the game itself — open e.g. `http://localhost:8080/?shot=discovery` to see one.

## Layout

```
main.ts            hand-in program: copies game/ + screenshots/ to /output,
                   writes /output/dossier.json (Node 22, stdlib only)
serve.ts           local static server for play-testing
vendor/            makefun-game.ts, the kit's dossier library, unchanged
game/
  index.html       the page: canvas + script load order
  style.css        page chrome
  src/config.js    tuning, planet table, anomaly names
  src/random.js    seeded RNG — the same seed builds the same Reach
  src/world.js     starfield, nebulae, planets, belt, ore, anomalies
  src/log.js       the discovery log
  src/input.js     keyboard + mouse
  src/audio.js     synthesized blips and chimes (WebAudio, no files)
  src/physics.js   thrust, drift, gravity tug, collisions, docking, ore
  src/render.js    canvas drawing: worlds, ship, HUD, log, star map, screens
  src/shots.js     deterministic screenshot states (?shot=)
  src/main.js      states, clock, scanning, winning, losing, frame loop
screenshots/        1-flight.jpg, 2-title.jpg, 3-discovery.jpg, 4-complete.jpg
```

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# check out/dossier.json, then run the kit check from the kit directory:
node ../kit/best-space-exploration-game-20261204-1200-kit/cli/makefun.mjs check --repo .
```

Built as entry `space-exploration-20261206-v1` by @ayangg88 for the best-space-exploration-game-20261204-1200 bounty. Original game, original art and names — no commercial game was copied.
