# EMBER PIER — lantern pier fishing, dusk to night

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/goodghost1/best-fishing-game-20261213-1200-entry/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/goodghost1/best-fishing-game-20261213-1200-entry/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

You keep the lantern pier. Cast from the planks at dusk, read the bobber,
set the hook on the bite, and work each fish in against its runs — hold to
reel, release while it fights, or the line snaps at full tension. Every
catch is counted in the log with its weight and coin value, sells into the
pier shop (rod, braided line, glow bait, storm lantern), and lights one
more of the pier's fourteen lanterns as the evening slides from sunset to
deep night. Three spots — the shallow Pier Posts, the mid-water Channel and
the Deep Hole — and eight species that change with depth and hour, from
Ember Sprat at dusk to the glowing Moon Koi after dark.

## Play

Static files, no network, keyboard and mouse. Serve the folder and open the
game:

```
node serve.ts        # then open http://localhost:8080
```

Hold Space (or mouse) to charge a cast, release near the spot's power tick,
press Space on the `!` bite, then hold/release to manage line tension.
Keys 1–3 pick a spot, L opens the catch log, B the shop, M mutes.

## Layout

- `game/` — the playable game (`index.html`, `css/pier.css`, `js/` modules,
  one job each: species, spots, state, fishing machine, scene renderer,
  panels, shop, audio, autopilot staging for screenshots)
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` via `buildDossier` from `vendor/makefun-game.ts`
- `screenshots/` — four real renders (cover first), staged by the game's own
  autopilot from a fixed seed

MIT licensed.
