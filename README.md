# best-survival-game-20261130-2200-entry-v7

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/Abkhas/best-survival-game-20261130-2200-entry-v7/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/Abkhas/best-survival-game-20261130-2200-entry-v7/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

## EMBER HARVEST — a survival game

A farmer holds a burning apple orchard on the last night before dawn.
Wildfire is the threat AND the tool, and the harvest is food AND bait:
wildfire spreads, but controlled fire stops wildfire; fire cooks apples,
but fire smoke draws the wolves. Every system pulls the same resources
in opposite directions — the depth is in the concept, not bolted on.

- **THE WILDFIRE** — a wall of fire with a state machine ("WHAT IT DOES
  NEXT": spreads 3m → jumps the firebreak → crowns the trees), each step
  with a visible cost and answer.
- **GREYMAW + the pack** — drawn by the smoke, 11m out, a red ring on the
  ground; **SMOKE** is a 4th vital (60%, visibility −40%).
- **Three spend decisions on the cover** — WATER 6 (douse / drink / cool),
  WOOD 9 (feed fire / firebreak), APPLES 12 (eat / plant / bait) — each
  with a resource, a number, and the threat it answers.
- **PICK-1-OF-3** decision screen (shot 2), a proof screen with a
  **HARVEST SCORE of 7,314** (shot 3), and a bright dawn (shot 4).
- **44 recipes** (11 tools / 13 structures / 10 food / 10 gear), 7 nights,
  1,680 steps, 57 events, one save state DAY 7, beacon 3/5.
- Companion: **BISCUIT** the dog — "Barks at the smoke — the pack is close."

## Run it

```sh
node main.ts
```

Or open `game/index.html` in a desktop browser (no network, no build step).
Keys: F feed fire · D douse · K drink · C cool apples · E eat · P plant ·
B bait / firebreak · L lantern · Q horn. Shots: `?shot=cover|decision|ledger|dawn`
(frozen renders for screenshots; without `?shot` the game plays live).

---

*EMBER HARVEST — GREYMAW v7a. Built for best-survival-game-20261130-2200.*
