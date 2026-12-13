# IRONBLOOM — Thorns of the Clockwork Glasshouse

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/17T-ProGimank/makefun-best-roguelike-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/17T-ProGimank/makefun-best-roguelike-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

You are the last brass gardener. Climb 8 floors of a moonlit clockwork
glasshouse, build a deck of shears, venom and thorns, and prune the
furnace-hearted **Thorn Engine** before it strangles the bloom.

## How to run

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` directly in desktop Chrome. No build step, no
network requests, no external assets — every figure is hand-drawn inline
SVG and every sound is synthesized with WebAudio.

## What's inside

- **48 cards** (attack / skill / power; common, uncommon, rare; every card
  upgradeable to its `+` form) across poison, thorns, block, energy and
  draw archetypes. Rules text is generated from the same numbers the
  engine executes.
- **Bloom Chain combo meter** — alternate card types in a turn: chain 3
  gives +2 damage / +3 Block, chain 5 is FULL BLOOM (+1 Energy, draw 1).
- **21 pest-machines** with distinct silhouettes and fixed move patterns,
  so intent badges show the *exact* incoming damage after all modifiers.
  2 elites, and a two-phase boss that enrages at 50% HP and summons help.
- **8-floor branching map** (battle / elite / rest / shop / event /
  treasure, all guaranteed), seeded runs with enterable + daily seeds.
- **16 relics, 7 potions, 8 events** with real choices, a shop (buy
  cards/relics/potions, prune a card), rests (heal or upgrade), card
  rewards (pick 1 of 3 or skip), gold, and 4 Thorn difficulty levels.
- Title / how-to-play / deck viewer / map peek / combat log / victory and
  defeat screens with run stats. Keyboard: `1–9` play card or pick
  target, `E` end turn, `M` map, `D` deck.

Balance was tuned with a greedy-bot harness over seeds 1–200: **33.0%
win rate, average floor reached 7.92**, zero invariant violations. See
`methodology.md` for the design and the full numbers.

## Source layout

Pure logic (importable in Node, no DOM): `config`, `rng`, `cards-data`,
`enemies-data`, `relics-data`, `map-gen`, `game-state`, `combat-engine`,
`rewards`, `shop-events`. Presentation: `scene` (glasshouse backdrop),
`figures` (SVG characters), `render-hud`, `render-cards`, `render-map`,
`fx`, `sound`, `input`, `shots` (screenshot staging), `main`, `style.css`.

---

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
New to make.fun? Join with my referral: https://make.fun/r/m4psg5rh
