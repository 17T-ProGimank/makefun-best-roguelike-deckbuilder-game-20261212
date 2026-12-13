// enemies-data.js — the pest-machines of the glasshouse.
// Each enemy has a FIXED move pattern that cycles, so its intent badge
// is always exact: what you see is precisely what will happen.
// Move fields: d damage, h hits, block, str (self Strength), weak / vuln /
// poison applied to you, summon (enemy id), heal (self).
const E = (id, name, hp, art, hue, size, moves) => ({ id, name, hp, art, hue, size, moves });

export const ENEMIES = [
  E('aphid', 'Aphid Skitter', 26, 'aphid', 95, 0.8, [{ d: 5 }, { d: 7 }, { block: 6 }]),
  E('mite', 'Gear Mite', 20, 'mite', 30, 0.7, [{ d: 4, h: 2 }, { d: 6 }, { str: 2 }]),
  E('wasp', 'Brass Wasp', 30, 'wasp', 45, 0.9, [{ d: 8 }, { d: 5, poison: 2 }, { d: 10 }]),
  E('beetle', 'Boiler Beetle', 44, 'beetle', 18, 1.05, [{ d: 9 }, { block: 10 }, { d: 12 }]),
  E('moth', 'Lantern Moth', 32, 'moth', 265, 0.95, [{ d: 6, weak: 1 }, { d: 9 }, { d: 6, vuln: 1 }]),
  E('snail', 'Snail Turret', 52, 'snail', 160, 1.1, [{ block: 12 }, { d: 11 }, { d: 7, h: 2 }]),
  E('spider', 'Spider Drone', 36, 'spider', 220, 1.0, [{ d: 7, poison: 3 }, { d: 10 }, { d: 5, h: 2 }]),
  E('mantis', 'Shear Mantis', 42, 'mantis', 120, 1.1, [{ d: 11 }, { d: 6, h: 2 }, { str: 2, block: 6 }]),
  E('caterpillar', 'Pipe Caterpillar', 48, 'caterpillar', 85, 1.05, [{ d: 8 }, { heal: 8 }, { d: 13 }]),
  E('dragonfly', 'Glass Dragonfly', 34, 'dragonfly', 190, 0.95, [{ d: 6, h: 2 }, { d: 12 }, { weak: 2, block: 5 }]),
  E('scorpion', 'Valve Scorpion', 46, 'scorpion', 350, 1.05, [{ d: 10, poison: 2 }, { d: 14 }, { block: 9, str: 1 }]),
  E('fungus', 'Soot Fungus', 40, 'fungus', 275, 1.0, [{ poison: 4 }, { d: 8 }, { d: 6, weak: 2 }]),
  E('hornet', 'Furnace Hornet', 38, 'hornet', 25, 1.0, [{ d: 12 }, { d: 7, h: 2 }, { str: 3 }]),
  E('crab', 'Irrigation Crab', 56, 'crab', 205, 1.15, [{ d: 10 }, { block: 14 }, { d: 15 }]),
  E('bat', 'Bellows Bat', 36, 'bat', 240, 0.95, [{ d: 8, vuln: 1 }, { d: 11 }, { d: 5, h: 3 }]),
  E('centipede', 'Conveyor Centipede', 54, 'centipede', 140, 1.15, [{ d: 7, h: 2 }, { d: 14 }, { d: 9, poison: 3 }]),
  E('owl', 'Clockwork Owl', 44, 'owl', 38, 1.05, [{ d: 11 }, { weak: 2, vuln: 1 }, { d: 8, h: 2 }]),
  E('rhino', 'Piston Rhino Beetle', 68, 'rhino', 210, 1.25, [{ block: 10 }, { d: 17 }, { d: 12, weak: 1 }]),
  // ---- elites ----
  E('queenwasp', 'QUEEN OF THE HIVE-ENGINE', 100, 'queen', 42, 1.5,
    [{ d: 13 }, { summon: 'mite' }, { d: 8, h: 2 }, { str: 2, block: 10 }]),
  E('ironstag', 'THE IRON STAG', 115, 'stag', 150, 1.55,
    [{ d: 16 }, { block: 16, str: 1 }, { d: 10, h: 2 }, { d: 20 }]),
  // ---- boss: two phases, pattern swaps at 50% HP (see combat-engine) ----
  E('thornengine', 'THE THORN ENGINE', 214, 'boss', 350, 2.6,
    [{ d: 15 }, { d: 9, h: 2 }, { block: 18, str: 1 }, { d: 18, weak: 1 }]),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map(e => [e.id, e]));
export const BOSS_PHASE2 = [
  { d: 11, h: 3 }, { summon: 'wasp' }, { d: 22 }, { str: 2, block: 14 }, { d: 13, h: 2, poison: 2 },
];

// Encounter tables by depth. Early floors are gentle; later floors mix
// two and three pest-machines so intents must be planned around.
const TIER1 = [['aphid'], ['mite', 'mite'], ['wasp'], ['aphid', 'mite'], ['moth'], ['beetle']];
const TIER2 = [['beetle', 'aphid'], ['spider'], ['mantis'], ['snail'], ['wasp', 'moth'],
  ['dragonfly', 'mite'], ['caterpillar'], ['fungus', 'aphid']];
const TIER3 = [['scorpion', 'moth'], ['hornet', 'spider'], ['crab'], ['bat', 'wasp'],
  ['centipede'], ['owl', 'aphid'], ['mantis', 'dragonfly'], ['rhino']];
const TIER4 = [['rhino', 'moth'], ['centipede', 'spider'], ['crab', 'hornet'],
  ['owl', 'mantis'], ['scorpion', 'bat'], ['ironstag-escort']];

export function pickEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['thornengine'];
  if (kind === 'elite') return [rng.pick(['queenwasp', 'ironstag'])];
  const table = floor <= 2 ? TIER1 : floor <= 4 ? TIER2 : floor <= 6 ? TIER3 : TIER4;
  let enc = rng.pick(table);
  if (enc[0] === 'ironstag-escort') enc = ['hornet', 'hornet', 'mite'];
  return enc.slice();
}
