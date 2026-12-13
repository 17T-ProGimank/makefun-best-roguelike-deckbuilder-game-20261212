# INKBOUND RONIN — a woodblock deckbuilder

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/17T-ProGimank/makefun-best-roguelike-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/17T-ProGimank/makefun-best-roguelike-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

You are a ronin printed in ink that never dried. Climb 8 floors of the
paper-moon road — kappa fords, fox weddings, a wall that refuses to be a
road — and cut down **THE PAPER MOON ONI** before it folds you into the
print.

Every picture is hand-built inline SVG in an ukiyo-e woodblock idiom:
cream paper, indigo ranges, a vermilion sun, seigaiha waves, bold black
key-block outlines and print grain. Each card carries its own little
collectible print — a great wave, a torii in the rain, a thousand cranes.

## How to run

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` directly in desktop Chrome. No build step, no
network requests, no external assets — every figure is inline SVG and
every sound is synthesized with WebAudio.

## What's inside

- **54 cards** (20 common / 20 uncommon / 14 rare; attack / skill / power;
  every card upgradeable to its `+` form), each with a procedurally
  painted woodblock scene. Rules text is generated from the same numbers
  the engine executes.
- **Stances 流 FLOW / 岩 STONE / 嵐 STORM** — every card feeds one stance
  meter; the leading stance at 2+ pips grants its bonus (draw +1 /
  +5 Block & +2 Thorns / attacks +2). The stance wheel sits in the
  combat HUD, always visible.
- **22 yokai** — kappa, tengu, jorogumo, kitsune, rokurokubi, nurikabe,
  gashadokuro and more, each a distinct layered SVG figure with glowing
  eyes and a fixed move pattern, so intent badges show the *exact*
  incoming damage after all modifiers. 2 elites, and a two-phase boss
  that tears its paper moon at 50% HP and summons wisps.
- **8-floor branching map** (battle / elite / rest / shop / event /
  treasure, all guaranteed), seeded runs with enterable + daily seeds,
  and 4 Ink difficulty levels.
- **16 relics, 7 potions, 8 events** with real choices, a shop (buy
  cards/relics/potions, forget a card), rests (heal or upgrade), card
  rewards (pick 1 of 3 or skip), and gold.
- Statuses: Block, Strength, Weak, Vulnerable, Bleed, Thorns, Regen.
  Title / how-to-play / deck viewer / combat log / victory and defeat
  screens with run stats. Keyboard: `1–9` play card or pick target,
  `E` end turn, `D` deck, `M` map, `Esc` cancel.

Balance was tuned with a greedy-bot harness over seeds 1–200: **37.5%
win rate, average floor reached 7.50 / 8**, zero invariant violations.
See `methodology.md` for the design and the full numbers.

## Source layout

Pure logic (importable in Node, no DOM): `rng`, `cards`, `enemies`,
`relics`, `engine` (map, combat, shop, events). Presentation: `art`
(woodblock backdrop, ronin, yokai figures, card prints), `render`
(every screen), `main` (controller, input, screenshot staging),
`style.css`. `tools/selftest.mjs` is the balance harness.

---

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
New to make.fun? Join with my referral: https://make.fun/r/m4psg5rh
