# INKBOUND RONIN — methodology

## Why a new print

Rounds 1–2 of this bounty (GLASSHOUSE OF THORNS, IRONBLOOM) shared one
clockwork-glasshouse theme and scored flat (~590k, ranks ~#1,500–1,700).
Round 3 is a deliberate break: a new theme, a new art direction, and
illustrated card art instead of an icon on a gradient. The whole game is
drawn as ukiyo-e woodblock prints — flat ink shapes, bold black
key-block outlines, a vermilion sun / paper moon disc, indigo mountain
ranges, seigaiha wave patterns and print grain, all inline SVG with no
external assets.

## Design pillars

1. **Cards as collectible prints.** Each of the 54 cards paints a layered
   mini-scene (sky gradient, sun/moon disc, two mountain ranges, a motif
   — great wave, torii, crane, koi, lightning, sakura branch, lantern…)
   chosen per card, with deterministic grain. A hand of cards reads as a
   fan of prints, not a row of icons.
2. **Stances as the signature mechanic.** Every card is tagged FLOW,
   STONE or STORM. Playing it adds a pip to that stance; the leading
   stance at 2+ pips is active (FLOW: draw +1 each turn; STONE: +5
   Block and +2 Thorns each turn; STORM: attacks +2). The stance wheel
   and pip tracks are permanently in the combat HUD, so the mechanic is
   visible in every combat screenshot and every decision: deepen the
   stance you have, or pivot when the fight turns.
3. **Exact intents.** Yokai follow fixed move patterns, so intent badges
   show the precise damage after Strength / Weak / Vulnerable. No hidden
   rolls inside combat; all randomness is in the seeded road (map,
   encounters, rewards), reproducible from the seed alone.
4. **Yokai with silhouettes.** 19 wild spirits (kappa, tengu, jorogumo,
   kitsune, rokurokubi, nurikabe, gashadokuro, umibozu, hannya…), 2
   elites (Daidarabotchi, Shuten-Doji) and the two-phase Paper Moon Oni,
   each a distinct layered SVG figure with glowing eyes.

## Content

- 54 cards (20 common / 20 uncommon / 14 rare), all upgradeable;
  rules text generated from the executed effect numbers.
- 22 enemies, 16 relics, 7 potions, 8 events, shop with card removal,
  rest heal/upgrade, treasure, 8-floor branching map ending in the boss.
- Statuses: Block, Strength, Weak, Vulnerable, Bleed, Thorns, Regen.
- 4 Ink difficulty levels, enterable + daily seeds, keyboard + mouse.

## Balance measurement

`tools/selftest.mjs` drives the exact shipped engine headlessly with a
greedy bot (highest value-per-energy card first, weakest target, path
choices by HP/gold, buys relics, rests when hurt). Invariants checked
every step: HP bounds for both sides, energy never negative, pile totals
equal deck size, gold never negative, combat termination, and a
determinism spot-check (seed 42 twice, identical outcome).

Measured, seeds 1–200:

| Difficulty | Win rate | Avg floor | Avg final HP | Violations |
|---|---|---|---|---|
| Pale Ink (0) | **37.5%** (75/200) | 7.50 / 8 | 10.3 | 0 |
| Black Ink (3) | 3.0% (6/200) | 5.76 / 8 | 0.9 | 0 |

Floor histogram (Pale Ink): {3: 2, 4: 6, 5: 10, 6: 15, 7: 5, 8: 162} —
most runs reach the boss; the boss fight itself is the wall, which is
where a roguelike should be decided. A greedy bot winning ~37% leaves
room for a thinking player to do better without making the road trivial.

## Screenshots

`?shot=1..4&seed=7` stages real game states through the same engine and
renderer (mid-combat vs kappa + tengu with STORM lit; mid-climb map with
walked path and glowing choices; elite reward with three illustrated
cards; boss phase 2 with upgraded rares in hand), captured at 1280×800
in headless Chromium and saved as JPEG.
