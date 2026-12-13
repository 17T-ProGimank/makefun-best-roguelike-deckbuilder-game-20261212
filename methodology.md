# IRONBLOOM — design & balance methodology

## Design intent

A complete roguelike deckbuilder in one static page: an 8-floor branching
map (7 branching floors + boss dome) climbed by a brass gardener-automaton
through a Victorian clockwork glasshouse. The signature system is the
**Bloom Chain**: alternating Attack/Skill/Power cards in one turn builds a
visible chain meter — chain 3 grants +2 attack damage and +3 Block, chain
5 ("FULL BLOOM") grants +1 Energy and draws a card. It rewards varied
decks and makes every hand a small sequencing puzzle on top of the usual
intent arithmetic.

Enemy intents are **exact**: each pest-machine cycles a fixed move
pattern, and the badge shows damage after Strength, Weak, Vulnerable,
floor scaling and Thorn level. Card rules text is generated from the same
effect table the engine executes, so text and behaviour cannot drift.

## Content (measured from the data modules)

- 48 cards (16 common / 18 uncommon / 14 rare), all upgradeable
- 21 enemies: 18 normal kinds, 2 elites, 1 two-phase boss
  (phase 2 at 50% HP: new pattern, summons, +2 Strength)
- 16 relics, 7 potions, 8 events, shop with card removal,
  rest heal/upgrade, treasure rooms, 4 Thorn difficulty levels
- Statuses: Block, Strength, Weak, Vulnerable, Poison, Thorns, Regen

## Balance model

All tuning constants live in `game/src/config.js`. The pure-logic modules
(`rng`, `cards-data`, `enemies-data`, `map-gen`, `game-state`,
`combat-engine`, `rewards`, `shop-events`) import cleanly in Node, so a
greedy-bot harness can play full runs headlessly: it values cards by
damage/block/status/draw per Energy (with a chain-alternation bonus and a
lethal bonus), targets the weakest enemy, paths toward rests when hurt
and elites when healthy, buys/prunes in shops, and picks rewards by
value density.

### Measured results (seeds 1–200, Thorn level 0)

- **Win rate: 66/200 = 33.0%**
- **Average floor reached: 7.92 / 8**
- Deaths by floor: floor 5: 2, floor 6: 1, floor 7: 7, floor 8 (boss): 124
- Invariant violations: **0** (checked every card play: hand + draw +
  discard + exhaust == deck size, Energy ≥ 0, HP ≤ max HP; every map
  contains rest/shop/elite/event/treasure/boss and has no dead ends)
- Determinism spot-check: seed 7 produces identical map, first combat
  and opening hand across two independent runs

The bot is deliberately mediocre (no lookahead, weakest-target focus), so
33% for the bot means a thinking player wins more often while the boss
remains a real wall — most deaths happen in the dome, which is the
intended shape. Key knobs that got us here from an initial 0.5% bot win
rate: enemy damage scale 0.83, enemy HP scale 0.86, gardener 92 HP,
+4 HP mend after each battle, rest heal 40%, boss 214 base HP.

## Screenshot staging

`screenshots/` are real headless-Chrome renders (1280×800) of the game
itself. `game/src/shots.js` drives the real engine into representative
mid-run states via `?shot=1..4&seed=7`: (1) floor-4 combat vs Shear
Mantis + Furnace Hornet with Bloom Chain ×4 and damage numbers flying,
(2) the branching map mid-climb with the taken path lit and two glowing
choices, (3) an elite card-reward choice over the dimmed battlefield,
(4) the Thorn Engine in phase 2 against upgraded rare cards at Full
Bloom. No compositing or editing; PNG renders converted to JPEG q82 to
fit the 256 KiB cap (109–169 KiB each).

## Hand-in

`node main.ts` copies `game/` + `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the vendored
`buildDossier`. Verified locally: output contains `game/`,
`screenshots/` (4 JPEGs) and `dossier.json` (910,275 bytes).
