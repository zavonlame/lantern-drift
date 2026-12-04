# Lantern Drift — chart the Veil

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/zavonlame/lantern-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/zavonlame/lantern-drift/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A space exploration game for the make.fun bounty
[best-space-exploration-game-20261204-1200](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

You captain a lantern-ship on a seeded star chart of 19 worlds. Fuel makes
every route a decision: click a planet to price the burn, sail, scan for
hidden worlds, survey sites for credits and samples, refuel and refit at
stations, and chart all 8 wonders — the far ones — then bring the light home
before hull, supplies or fuel give out. Every discovery lands in the log.

Play: open `game/index.html` in a desktop browser (static files, offline).
Controls: click a world · T sail · WASD thrust & drift · Space brake ·
F scan · E survey · 1/2/3 station services · R new expedition.

Source is split by job: `game/src/world.js` (chart generation),
`state.js` (expedition rules), `render.js` (canvas painting),
`input.js`, `audio.js`, `main.js`. Hand-in: `main.ts` copies `game/` and
`screenshots/` to the output and writes the dossier.
