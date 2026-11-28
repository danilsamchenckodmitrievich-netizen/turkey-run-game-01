[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/danilsamchenckodmitrievich-netizen/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/danilsamchenckodmitrievich-netizen/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Turkey Run: Gobble or Roast 🦃

Thanksgiving is coming, and Farmer Bram wants you for dinner. You are the turkey — outrun the farmer through the farmyard, the barn and the kitchen, jump the glowing ovens, duck under the swinging carving knives, grab corn for points, hide in haystacks to lose the farmer's trail, and reach the woods 1750 m away to **escape**.

A complete original game in vanilla JS + Canvas, playable offline from static files — no libraries, no network, all art drawn in code and all sounds synthesised with WebAudio.

## How to play

- **Space / ↑ / W / click** — jump (over ovens, fences and fox traps)
- **↓ / S / click lower half** — duck (under the carving knife)
- **P** — pause, **M** — mute (a 🔇 MUTED indicator shows in the HUD), **Enter** — start / restart (or click the button)
- Collect **corn (+10, chained corn pays +5 per link)** and **golden feathers (+25, brief shield — a 🛡 icon shows while it lasts)**. Near-misses pay **+15**. Every hit costs a life and lets the farmer close in — lose all 3 lives (or let him catch you: he never stops closing in, and two hits from a full gap are enough) and you're dinner. Reach 1750 m and you escape!

Difficulty rises as you run: the turkey speeds up and hazards come faster, across three stages — Farmyard (fences, hay), Barn & Kitchen (ovens, knives, in a real tiled kitchen), and the Woods (faster mixed patterns, fox traps). Hiding in a haystack really works: 2 s hidden and the farmer loses 40 m of trail.

Difficulty rises as you run: the turkey speeds up and hazards come faster, across three stages — Farmyard, Barn & Kitchen, and the Woods.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Screenshots: `?shot=title|play|play-early|kitchen|end|win` stages a scene for a screenshot.
