// cards-data.js — the full card pool. Rules text is GENERATED from the
// same effect numbers the combat engine executes, so a card can never
// promise something the engine does not do.
// Effect fields: dmg, hits, block, draw, energy, poison, weak, vuln, str,
// thorns, regen, heal, aoe (hit/debuff every enemy), exhaust (this card),
// energyPerTurn / drawPerTurn / atkBonus (powers).
const C = (id, name, cost, type, rarity, glyph, hue, fx, up) =>
  ({ id, name, cost, type, rarity, glyph, hue, fx, up: up || {} });

export const CARDS = [
  // ---- starter & commons ----
  C('shear', 'Pruning Shears', 1, 'attack', 'common', '✂', 18, { dmg: 7 }, { dmg: 10 }),
  C('guard', 'Brass Guard', 1, 'skill', 'common', '⛨', 42, { block: 6 }, { block: 9 }),
  C('snip', 'Quick Snip', 0, 'attack', 'common', '✦', 95, { dmg: 4 }, { dmg: 6 }),
  C('sweep', 'Broom Sweep', 1, 'attack', 'common', '≋', 160, { dmg: 5, aoe: 1 }, { dmg: 7 }),
  C('sap', 'Sap Dart', 1, 'attack', 'common', '☠', 120, { dmg: 4, poison: 3 }, { dmg: 5, poison: 5 }),
  C('vine', 'Vine Lash', 1, 'attack', 'common', '❦', 130, { dmg: 6, weak: 1 }, { dmg: 8, weak: 2 }),
  C('plate', 'Boiler Plate', 2, 'skill', 'common', '▦', 36, { block: 12 }, { block: 16 }),
  C('oil', 'Oiling Can', 1, 'skill', 'common', '⚙', 48, { draw: 2 }, { draw: 3 }),
  C('stoke', 'Stoke the Furnace', 0, 'skill', 'common', '♨', 24, { energy: 1 }, { energy: 2 }),
  C('thornmail', 'Thornmail', 1, 'skill', 'common', '♠', 110, { block: 4, thorns: 3 }, { block: 6, thorns: 5 }),
  C('spray', 'Pesticide Spray', 1, 'skill', 'common', '☣', 140, { poison: 4, aoe: 1 }, { poison: 6 }),
  C('rake', 'Iron Rake', 2, 'attack', 'common', 'Ψ', 200, { dmg: 13 }, { dmg: 17 }),
  C('trowel', 'Trowel Jab', 1, 'attack', 'common', '†', 30, { dmg: 6, vuln: 1 }, { dmg: 8, vuln: 2 }),
  C('mist', 'Cooling Mist', 1, 'skill', 'common', '☁', 190, { block: 5, draw: 1 }, { block: 8, draw: 1 }),
  C('seedbomb', 'Seed Bomb', 1, 'attack', 'common', '✿', 80, { dmg: 3, hits: 3 }, { dmg: 4 }),
  C('photosyn', 'Photosynthesis', 1, 'skill', 'common', '☀', 55, { heal: 4, block: 4 }, { heal: 6, block: 6 }),
  // ---- uncommons ----
  C('hedgetrim', 'Hedge Trimmer', 2, 'attack', 'uncommon', '⚔', 12, { dmg: 8, hits: 2 }, { dmg: 10 }),
  C('glasswall', 'Glass Wall', 2, 'skill', 'uncommon', '◇', 185, { block: 14, draw: 1 }, { block: 18, draw: 1 }),
  C('venomgraft', 'Venom Graft', 1, 'power', 'uncommon', '☠', 125, { poison: 2, aoe: 1, thorns: 2 }, { poison: 3, thorns: 3 }),
  C('overwind', 'Overwind Spring', 1, 'power', 'uncommon', '⟳', 45, { energyPerTurn: 1 }, { cost: 0 }),
  C('fertilizer', 'Fertilizer', 1, 'skill', 'uncommon', '✚', 90, { str: 2 }, { str: 3 }),
  C('barbwire', 'Barbed Trellis', 2, 'power', 'uncommon', '♣', 105, { thorns: 5 }, { thorns: 7, cost: 1 }),
  C('acidrain', 'Acid Rain', 2, 'attack', 'uncommon', '☂', 150, { dmg: 7, poison: 4, aoe: 1 }, { dmg: 9, poison: 6 }),
  C('rootbind', 'Rootbind', 1, 'skill', 'uncommon', '⚓', 115, { weak: 2, vuln: 2 }, { weak: 3, vuln: 3 }),
  C('sundial', 'Sundial', 1, 'skill', 'uncommon', '◐', 50, { draw: 3, exhaust: 1 }, { draw: 4 }),
  C('flytrap', 'Venus Flytrap', 2, 'attack', 'uncommon', '♛', 340, { dmg: 16, heal: 5 }, { dmg: 20, heal: 7 }),
  C('steamvent', 'Steam Vent', 1, 'attack', 'uncommon', '♨', 20, { dmg: 9, weak: 1, aoe: 1 }, { dmg: 12 }),
  C('pollen', 'Pollen Cloud', 1, 'skill', 'uncommon', '❀', 60, { weak: 2, aoe: 1, draw: 1 }, { weak: 3 }),
  C('grafting', 'Grafting Kit', 0, 'skill', 'uncommon', '✂', 100, { energy: 1, draw: 1, exhaust: 1 }, { exhaust: 0 }),
  C('ironbark', 'Ironbark Skin', 2, 'power', 'uncommon', '▤', 35, { regen: 3 }, { regen: 4, cost: 1 }),
  C('thornvolley', 'Thorn Volley', 2, 'attack', 'uncommon', '➶', 95, { dmg: 4, hits: 4 }, { dmg: 5 }),
  C('compost', 'Compost Heap', 1, 'skill', 'uncommon', '♻', 85, { heal: 8, exhaust: 1 }, { heal: 12 }),
  C('geartrain', 'Gear Train', 2, 'power', 'uncommon', '⚙', 40, { drawPerTurn: 1 }, { cost: 1 }),
  C('shatter', 'Shatterpane', 1, 'attack', 'uncommon', '✧', 195, { dmg: 10, vuln: 2 }, { dmg: 13, vuln: 3 }),
  // ---- rares ----
  C('ironbloom', 'IRONBLOOM', 3, 'attack', 'rare', '❀', 350, { dmg: 14, hits: 3, aoe: 1 }, { dmg: 17 }),
  C('heartengine', 'Heart Engine', 2, 'power', 'rare', '♥', 355, { str: 3, regen: 2 }, { str: 4, regen: 3 }),
  C('nightbloom', 'Nightbloom', 1, 'power', 'rare', '☾', 265, { atkBonus: 3 }, { atkBonus: 4, cost: 0 }),
  C('glassstorm', 'Glass Storm', 3, 'attack', 'rare', '✵', 180, { dmg: 11, hits: 2, aoe: 1, vuln: 1 }, { dmg: 14 }),
  C('wrathofroots', 'Wrath of Roots', 2, 'attack', 'rare', '♠', 120, { dmg: 12, poison: 8 }, { dmg: 15, poison: 11 }),
  C('aegisdome', 'Aegis Dome', 2, 'skill', 'rare', '⬡', 200, { block: 20, thorns: 4 }, { block: 26, thorns: 6 }),
  C('perpetual', 'Perpetual Motion', 2, 'power', 'rare', '∞', 45, { energyPerTurn: 1, drawPerTurn: 1 }, { cost: 1 }),
  C('reaper', "Reaper's Scythe", 2, 'attack', 'rare', '☽', 280, { dmg: 22, heal: 8 }, { dmg: 28, heal: 11 }),
  C('verdigris', 'Verdigris Plague', 2, 'skill', 'rare', '☣', 155, { poison: 10, weak: 2, aoe: 1 }, { poison: 14, weak: 3 }),
  C('secondbloom', 'Second Bloom', 1, 'skill', 'rare', '✿', 320, { heal: 14, draw: 2, exhaust: 1 }, { heal: 18, draw: 3 }),
  C('thorncrown', 'Thorn Crown', 2, 'power', 'rare', '♔', 110, { thorns: 8, str: 2 }, { thorns: 11, str: 3 }),
  C('sunlance', 'Sunlance', 2, 'attack', 'rare', '☀', 48, { dmg: 9, hits: 3 }, { dmg: 11 }),
  C('deepwinter', 'Deep Winter', 2, 'skill', 'rare', '❄', 205, { weak: 3, vuln: 3, aoe: 1, block: 10 }, { weak: 4, vuln: 4, block: 14 }),
  C('overgrowth', 'Overgrowth', 3, 'power', 'rare', '♣', 130, { regen: 4, thorns: 4, str: 2 }, { regen: 5, thorns: 6, str: 3, cost: 2 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const STARTER_DECK = ['shear', 'shear', 'shear', 'shear', 'shear',
  'guard', 'guard', 'guard', 'guard', 'trowel'];

export function cardFx(def, up) {
  if (!up) return def.fx;
  const fx = { ...def.fx };
  for (const k in def.up) if (k !== 'cost') fx[k] = def.up[k];
  return fx;
}
export function cardCost(def, up) {
  return up && def.up.cost !== undefined ? def.up.cost : def.cost;
}
export function cardName(def, up) { return def.name + (up ? '+' : ''); }

// Human rules text, built from the exact numbers the engine applies.
export function cardText(def, up) {
  const fx = cardFx(def, up);
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits ? '×' + fx.hits : ''} damage${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.poison) parts.push(`Apply ${fx.poison} Poison${fx.aoe && !fx.dmg ? ' to ALL' : ''}.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak${fx.aoe && !fx.dmg ? ' to ALL' : ''}.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable${fx.aoe && !fx.dmg ? ' to ALL' : ''}.`);
  if (fx.str) parts.push(`Gain ${fx.str} Strength.`);
  if (fx.thorns) parts.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.regen) parts.push(`Gain ${fx.regen} Regen.`);
  if (fx.heal) parts.push(`Heal ${fx.heal}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.draw) parts.push(`Draw ${fx.draw}.`);
  if (fx.energyPerTurn) parts.push(`+${fx.energyPerTurn} Energy each turn.`);
  if (fx.drawPerTurn) parts.push(`Draw +${fx.drawPerTurn} each turn.`);
  if (fx.atkBonus) parts.push(`Attacks deal +${fx.atkBonus}.`);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function cardsByRarity(rarity) {
  return CARDS.filter(c => c.rarity === rarity);
}
