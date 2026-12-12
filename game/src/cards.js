// cards.js — the 36-card pool. Cards are pure data: an `fx` bundle the combat
// engine interprets, so balance lives here and rules live in combat.js.
// target: 'enemy' (pick one), 'all' (every enemy), 'self' (no pick needed).
// fx keys: dmg, hits, block, draw, energy, poison, weak, vuln, str, thorns,
// heal, regen, plated, exhaust (this card leaves the combat), special.
const C = (id, name, cost, type, rarity, target, icon, flavor, fx, up, upCost) =>
  ({ id, name, cost, type, rarity, target, icon, flavor, fx, up: up || {}, upCost });

export const CARDS = [
  // ---- starters: the deck every run begins with ----
  C('shear', 'Pruning Shears', 1, 'attack', 'starter', 'enemy', '✂', 'Snip. Snip. Gone.', { dmg: 6 }, { dmg: 9 }),
  C('pane', 'Glass Pane', 1, 'skill', 'starter', 'self', '🪟', 'A spare pane, held just so.', { block: 5 }, { block: 8 }),
  C('watering', 'Watering Engine', 1, 'skill', 'starter', 'self', '💧', 'Pressure builds in the pipes.', { block: 4, draw: 1 }, { block: 7, draw: 1 }),
  // ---- common attacks ----
  C('thornwhip', 'Thorn Whip', 1, 'attack', 'common', 'enemy', '🌿', 'The roses object to visitors.', { dmg: 7, thorns: 2 }, { dmg: 10, thorns: 3 }),
  C('seedshot', 'Seed Shot', 0, 'attack', 'common', 'enemy', '🌰', 'Pfft. Pfft. Pfft.', { dmg: 4 }, { dmg: 6 }),
  C('rake', 'Iron Rake', 1, 'attack', 'common', 'enemy', '⛏', 'For stubborn soil and drones.', { dmg: 5, hits: 2 }, { dmg: 7, hits: 2 }),
  C('spray', 'Pesticide Spray', 1, 'attack', 'common', 'all', '🧴', 'Mint-scented doom.', { dmg: 4, poison: 2 }, { dmg: 6, poison: 3 }),
  C('hedge', 'Hedge Slam', 2, 'attack', 'common', 'enemy', '🌳', 'Topiary, weaponised.', { dmg: 14 }, { dmg: 19 }),
  C('vine', 'Strangle Vine', 1, 'attack', 'common', 'enemy', '🪢', 'It tightens when they struggle.', { dmg: 5, weak: 1 }, { dmg: 8, weak: 2 }),
  C('shard', 'Glass Shards', 1, 'attack', 'common', 'all', '💠', 'The roof remembers every storm.', { dmg: 6 }, { dmg: 9 }),
  C('trowel', 'Heavy Trowel', 1, 'attack', 'common', 'enemy', '🥄', 'Digging deeper than roots.', { dmg: 8, vuln: 1 }, { dmg: 11, vuln: 2 }),
  // ---- common skills ----
  C('trellis', 'Oak Trellis', 1, 'skill', 'common', 'self', '🪜', 'Something to lean on.', { block: 8 }, { block: 12 }),
  C('compost', 'Compost Heap', 1, 'skill', 'common', 'self', '🍂', 'Nothing here is wasted.', { block: 5, heal: 2 }, { block: 8, heal: 3 }),
  C('graft', 'Quick Graft', 0, 'skill', 'common', 'self', '🌱', 'New growth, old roots.', { draw: 2, exhaust: true }, { draw: 3, exhaust: true }),
  C('sundial', 'Sundial Shift', 1, 'skill', 'common', 'self', '☀', 'Borrow an hour from noon.', { energy: 1, draw: 1 }, { energy: 1, draw: 2 }),
  C('mist', 'Cooling Mist', 1, 'skill', 'common', 'all', '🌫', 'Even machines lose their nerve.', { weak: 2 }, { weak: 3 }),
  C('fertilizer', 'Fertilizer Bomb', 1, 'skill', 'common', 'enemy', '💣', 'Rich in nitrates. And regret.', { poison: 6 }, { poison: 9 }),
  C('barrier', 'Bramble Barrier', 2, 'skill', 'common', 'self', '🌵', 'Enter, if you enjoy bleeding.', { block: 10, thorns: 4 }, { block: 14, thorns: 6 }),
  // ---- uncommon ----
  C('chainsaw', 'Pruning Saw', 2, 'attack', 'uncommon', 'enemy', '🪚', 'It sings in B-flat.', { dmg: 6, hits: 3 }, { dmg: 8, hits: 3 }),
  C('sunbeam', 'Focused Sunbeam', 2, 'attack', 'uncommon', 'enemy', '🔆', 'A lens, a leaf, a lesson.', { dmg: 16, vuln: 2 }, { dmg: 22, vuln: 2 }),
  C('hail', 'Hail of Acorns', 2, 'attack', 'uncommon', 'all', '🌰', 'The oak provides artillery.', { dmg: 9 }, { dmg: 13 }),
  C('venom', 'Nightshade Venom', 1, 'attack', 'uncommon', 'enemy', '🍇', 'Sweet, then silent.', { dmg: 4, poison: 5 }, { dmg: 6, poison: 8 }),
  C('photosynth', 'Photosynthesis', 1, 'skill', 'uncommon', 'self', '🍃', 'Sunlight becomes resolve.', { regen: 4, block: 4 }, { regen: 6, block: 6 }),
  C('greenhouse', 'Reinforced Dome', 2, 'skill', 'uncommon', 'self', '🏛', 'Triple-glazed. Pest-proof-ish.', { block: 16 }, { block: 22 }),
  C('overclock', 'Overclocked Boiler', 0, 'skill', 'uncommon', 'self', '🔥', 'The gauge is merely a suggestion.', { energy: 2, exhaust: true }, { energy: 2, draw: 1, exhaust: true }),
  C('rootgrip', 'Root Grip', 1, 'skill', 'uncommon', 'all', '🫚', 'The floor itself takes sides.', { vuln: 2, weak: 1 }, { vuln: 3, weak: 1 }),
  C('beehive', 'Disturbed Beehive', 2, 'attack', 'uncommon', 'all', '🐝', 'Diplomacy has failed.', { dmg: 5, hits: 2, poison: 1 }, { dmg: 7, hits: 2, poison: 2 }),
  C('sap', 'Hardening Sap', 1, 'skill', 'uncommon', 'self', '🍯', 'Amber, but make it armour.', { plated: 3, block: 3 }, { plated: 5, block: 4 }),
  C('cultivate', 'Cultivate', 1, 'skill', 'uncommon', 'self', '📚', 'Every season teaches something.', { draw: 3 }, { draw: 4 }, 0),
  C('mulch', 'Mulch Armor', 1, 'power', 'uncommon', 'self', '🪵', 'Layers upon layers.', { plated: 2, thorns: 2 }, { plated: 3, thorns: 3 }),
  // ---- rare ----
  C('apex', 'Apex Bloom', 2, 'power', 'rare', 'self', '🌺', 'It opens once. So do they.', { str: 3, thorns: 3 }, { str: 4, thorns: 4 }),
  C('worldtree', 'World-Tree Cutting', 3, 'attack', 'rare', 'all', '🌍', 'A forest, delivered at speed.', { dmg: 18, heal: 6 }, { dmg: 24, heal: 8 }),
  C('catalyst', 'Catalyst Spores', 1, 'skill', 'rare', 'enemy', '🍄', 'Whatever is in them, doubles.', { special: 'doublePoison' }, { special: 'doublePoison', draw: 1 }),
  C('solstice', 'Solstice Engine', 2, 'power', 'rare', 'self', '⚙', 'The longest day, on tap.', { energy: 1, str: 2, exhaust: true }, { energy: 1, str: 3, draw: 1, exhaust: true }),
  C('thorncrown', 'Crown of Thorns', 2, 'attack', 'rare', 'all', '👑', 'Royalty, of a sort.', { dmg: 10, thorns: 6 }, { dmg: 14, thorns: 8 }),
  C('verdant', 'Verdant Surge', 1, 'skill', 'rare', 'self', '✨', 'Spring, compressed into a second.', { draw: 2, energy: 1, heal: 4 }, { draw: 3, energy: 1, heal: 6 }),
  C('glassstorm', 'Shattered Sky', 3, 'attack', 'rare', 'all', '🌩', 'Every pane, at once.', { dmg: 12, hits: 2 }, { dmg: 15, hits: 2 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const REWARD_POOL = CARDS.filter((c) => c.rarity !== 'starter');

// The deck a run starts with: 5 shears, 4 panes, 1 watering engine.
export function starterDeck() {
  return ['shear', 'shear', 'shear', 'shear', 'shear',
    'pane', 'pane', 'pane', 'pane', 'watering'];
}

let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, upgraded };
}
export function cardDef(card) { return CARD_BY_ID[card.id]; }
export function cardCost(card) {
  const d = cardDef(card);
  return card.upgraded && d.upCost !== undefined ? d.upCost : d.cost;
}
export function cardFx(card) {
  const d = cardDef(card);
  return card.upgraded ? { ...d.fx, ...d.up } : d.fx;
}
export function cardName(card) {
  return cardDef(card).name + (card.upgraded ? '+' : '');
}

// Rules text is generated from fx so the printed card can never lie.
export function describeFx(fx, target) {
  const parts = [];
  const who = target === 'all' ? ' to ALL enemies' : '';
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits > 1 ? ` × ${fx.hits}` : ''} damage${who}.`);
  if (fx.poison) parts.push(`Apply ${fx.poison} Poison${who}.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak${who}.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable${who}.`);
  if (fx.special === 'doublePoison') parts.push("Double the target's Poison.");
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.thorns) parts.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.str) parts.push(`Gain ${fx.str} Strength.`);
  if (fx.plated) parts.push(`Gain ${fx.plated} Plated.`);
  if (fx.regen) parts.push(`Gain ${fx.regen} Regen.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
export function cardText(card) {
  return describeFx(cardFx(card), cardDef(card).target);
}
