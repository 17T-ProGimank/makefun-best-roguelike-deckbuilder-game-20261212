# Methodology — Glasshouse of Thorns

## Design

A Slay-the-Spire-shaped roguelike deckbuilder with an original theme: a brass
gardener-automaton defending a clockwork glasshouse from pest-machines. The theme was
chosen to stand apart in screenshots (deep teal glass, brass trim, cream cards,
coral-red pests) and to give every system a garden name: cards are seed-packets and
tools, rests are potting benches, the shop is a seed merchant, elites guard relics,
and the boss is the Rootbound Engine.

Architecture is deliberately judge-legible: single-job ES modules
(`config`, `random`, `cards`, `enemies`, `map`, `state`, `combat`, `rewards`,
`render`, `input`, `sound`, `shots`, `main`), DOM rendering for crisp text at
1280×800, inline-SVG figures drawn in code (one silhouette per pest kind), WebAudio
synth sound, zero external assets or network requests.

Key structural choices:

- **Cards are data.** Each of the 37 cards is an `fx` bundle the combat engine
  interprets; the printed rules text is generated from that same bundle, so text and
  behaviour cannot drift apart. Upgrades are fx overrides.
- **Enemies are patterns, not dice.** Each of the 16 pest-machines cycles a fixed move
  pattern from a seeded offset, and the intent badge shows the exact number that will
  land (after Strength/Weak). Planning around intents is the core skill.
- **Seeded everything.** One mulberry32 stream per run drives map generation, shuffles,
  encounters and rewards, so a seed fully reproduces a run — and the self-test.
- **Map guarantees.** Generation ensures rests, a shop, an elite and an event exist,
  caps elites, and repairs edges so every node is reachable and every path can reach
  the boss.

## Balance model

Player: 80 HP, 3 Energy, draw 5, starter deck of 10 (5 attacks, 5 skills). Enemy HP
scales +5%/floor and damage +4%/floor; encounter size grows from 1–2 pests to mostly
2 (rarely 3). Card-reward rarity deepens with floor (rare 6% + 1.4%/floor, uncommon
40%). Rest heals 35% or upgrades; elites always drop one of 13 relics; potions drop
35% of battles. The boss (108 base HP, ~146 after floor scaling) cycles an 8-move
pattern peaking at a 16-damage hit plus Strength buffs.

## Self-test (measured, headless)

The pure-logic modules were driven in Node by a greedy bot (value-scored card play
with focus fire and lethal checks, intent-aware blocking value, path preferences for
rests/elites/shops, reward/shop/rest/event heuristics) over seeds 1–200:

- **Map soundness:** 200/200 generated maps fully reachable with a boss path.
- **Invariants:** 0 violations — hand+draw+discard+exhaust always equals deck size,
  Energy never negative, HP never above max, every bot play legal.
- **First balance pass:** bot won 1/200 runs (0.5%), dying mostly on floors 4–6 —
  far too hard. Tuning: player HP 72→80, rest heal 30%→35%, floor HP scaling
  9%→5%, damage scaling 7%→4%, smaller late encounters, late/elite/boss HP trimmed
  (boss 168→108), reward rarity raised.
- **Final:** bot won **22/200 runs (11.0%)**, reached floor 6.37 on average, won
  3.80 battles per run, finished with a 14.1-card deck and 0.53 relics. Deaths by
  floor: F3 ×10, F4 ×16, F5 ×44, F6 ×30, F7 ×20, F8 (boss) ×58.

An 11% win rate for a greedy bot that cannot plan multi-turn synergies, save potions
deliberately, or draft around a strategy is the intended difficulty: a human reading
intents should win noticeably more often, while a first run still teaches through
failure. The boss remains the wall (58 of 80 arrivals died there), which is where a
roguelike's wall belongs.

## Screenshots

`shots.js` stages four deterministic states through the real engine (`?shot=1..4&seed=7`):
mid-combat cover vs two pests with intents/statuses/log/HUD, the branching map with
deck and relic panels, a card-reward choice over the dimmed battlefield, and the boss
fight with upgraded rares. Each was rendered headless at 1280×800 and inspected
visually; the boss figure was enlarged and the map staging changed to prefer a fork
with two live choices after the first pass.
