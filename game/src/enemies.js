// enemies.js — the pest-machines infesting the glasshouse. Each has an HP
// range, a silhouette kind for the SVG renderer, and a move pattern the
// combat engine cycles through (with a seeded shuffle of the starting point),
// so intents are readable and learnable rather than purely random.
// move kinds: attack {dmg,hits}, block {amt}, buff {str}, debuff {weak|frail},
// sting {dmg,poison}, summon-less heal {heal}.
const E = (id, name, hp, kind, color, tier, moves) =>
  ({ id, name, hp, kind, color, tier, moves });
const atk = (dmg, hits = 1) => ({ kind: 'attack', dmg, hits });
const blk = (amt) => ({ kind: 'block', amt });
const buff = (str) => ({ kind: 'buff', str });
const weak = (n) => ({ kind: 'debuff', weak: n });
const frail = (n) => ({ kind: 'debuff', frail: n });
const sting = (dmg, poison) => ({ kind: 'sting', dmg, poison });

export const ENEMIES = [
  // ---- floor 1-2 pests ----
  E('aphid', 'Aphid Drone', [16, 20], 'drone', '#e4572e', 'normal',
    [atk(6), atk(6), blk(6)]),
  E('mite', 'Rust Mite', [13, 17], 'mite', '#c75146', 'normal',
    [atk(4, 2), atk(7), weak(1)]),
  E('snail', 'Boiler Snail', [24, 30], 'snail', '#d98e4a', 'normal',
    [blk(9), atk(8), atk(8)]),
  E('moth', 'Lantern Moth', [18, 23], 'moth', '#e8b04b', 'normal',
    [atk(7), frail(1), atk(5, 2)]),
  // ---- mid floors ----
  E('beetle', 'Pruning Beetle', [27, 34], 'beetle', '#b33a3a', 'normal',
    [atk(10), atk(6, 2), blk(10), atk(12)]),
  E('wasp', 'Wasp Automaton', [24, 30], 'wasp', '#e0a100', 'normal',
    [sting(6, 2), atk(9), sting(6, 2), atk(5, 2)]),
  E('fungus', 'Mildew Golem', [32, 40], 'fungus', '#8a7ca8', 'normal',
    [atk(9), buff(2), atk(11), blk(12)]),
  E('vine', 'Choking Vine', [28, 35], 'vine', '#5f8f5a', 'normal',
    [weak(2), atk(10), atk(7, 2), frail(1)]),
  E('spider', 'Glass Spider', [26, 33], 'spider', '#7a5c9e', 'normal',
    [atk(8), sting(5, 3), atk(11)]),
  // ---- late floors ----
  E('knight', 'Hedge Knight', [40, 48], 'knight', '#4f7d6b', 'normal',
    [blk(14), atk(13), atk(8, 2), buff(2)]),
  E('furnace', 'Furnace Toad', [44, 52], 'toad', '#c25e3a', 'normal',
    [atk(14), atk(14), frail(2), atk(9, 2)]),
  E('reaper', 'Scythe Harvester', [38, 45], 'reaper', '#94524a', 'normal',
    [atk(7, 3), weak(1), atk(16), atk(7, 3)]),
  // ---- elites: guard the relics ----
  E('queen', 'Aphid Queen', [70, 80], 'queen', '#d64570', 'elite',
    [buff(2), atk(12), sting(8, 3), atk(7, 2), blk(14)]),
  E('colossus', 'Terracotta Colossus', [85, 96], 'colossus', '#a85b2a', 'elite',
    [atk(16), blk(18), atk(10, 2), buff(3), atk(20)]),
  E('widow', 'Widow of the Rafters', [65, 74], 'widow', '#5c4a7a', 'elite',
    [sting(9, 4), atk(13), weak(2), atk(8, 2), sting(9, 4)]),
  // ---- the boss ----
  E('engine', 'The Rootbound Engine', [108, 108], 'engine', '#8c2f39', 'boss',
    [atk(13), buff(2), atk(8, 2), blk(18), sting(9, 3), atk(16), weak(2), atk(10, 2)]),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Which pests may appear on a floor (1-based). Early floors stay gentle.
export function enemyPoolForFloor(floor, tier) {
  if (tier === 'boss') return ['engine'];
  if (tier === 'elite') return ENEMIES.filter((e) => e.tier === 'elite').map((e) => e.id);
  const normals = ENEMIES.filter((e) => e.tier === 'normal');
  const upto = floor <= 2 ? 4 : floor <= 4 ? 9 : normals.length;
  return normals.slice(0, upto).map((e) => e.id);
}

// How many enemies a node throws at you, by floor and node kind.
export function encounterSize(rng, floor, nodeType) {
  if (nodeType === 'boss' || nodeType === 'elite') return 1;
  if (floor === 1) return rng.weighted([[1, 3], [2, 2]]);
  if (floor <= 3) return rng.weighted([[1, 3], [2, 4], [3, 0.5]]);
  return rng.weighted([[2, 5], [3, 1.5], [1, 1.5]]);
}
