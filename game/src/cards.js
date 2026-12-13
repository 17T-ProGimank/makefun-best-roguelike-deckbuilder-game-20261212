// cards.js — the INKBOUND RONIN card pool: 54 cards, every one upgradeable.
// Rules text is generated from the same effect numbers the engine runs,
// so a printed card can never promise what the engine does not do.
// Each card also carries a stance (flow / stone / storm — playing it feeds
// that stance meter) and an art scene: motif + palette for the procedural
// woodblock print painted inside the card frame (see art.js).
//
// Effect fields: dmg, hits, block, draw, energy, bleed, weak, vuln, str,
// thorns, regen, heal, aoe (every enemy), exhaust, energyPerTurn,
// drawPerTurn, atkBonus (powers), stancePips (extra pips in its stance).
const C = (id, name, cost, type, rarity, stance, motif, pal, fx, up) =>
  ({ id, name, cost, type, rarity, stance, motif, pal, fx, up: up || {} });

export const CARDS = [
  // ---------------- commons (20) ----------------
  C('katana', 'Katana Cut', 1, 'attack', 'common', 'storm', 'slash', 0, { dmg: 7 }, { dmg: 10 }),
  C('guard', 'Paper Guard', 1, 'skill', 'common', 'stone', 'umbrella', 1, { block: 6 }, { block: 9 }),
  C('iaido', 'Iaido Flick', 0, 'attack', 'common', 'flow', 'petals', 2, { dmg: 4 }, { dmg: 6 }),
  C('wavecut', 'Wave Cutter', 1, 'attack', 'common', 'flow', 'wave', 3, { dmg: 5, aoe: 1 }, { dmg: 7 }),
  C('inkdart', 'Ink Dart', 1, 'attack', 'common', 'storm', 'rain', 4, { dmg: 4, bleed: 3 }, { dmg: 5, bleed: 5 }),
  C('sleeve', 'Sleeve Snare', 1, 'attack', 'common', 'flow', 'bamboo', 5, { dmg: 6, weak: 1 }, { dmg: 8, weak: 2 }),
  C('stonewall', 'Stone Lantern', 2, 'skill', 'common', 'stone', 'lantern', 1, { block: 12 }, { block: 16 }),
  C('riverstep', 'River Step', 1, 'skill', 'common', 'flow', 'koi', 3, { draw: 2 }, { draw: 3 }),
  C('breath', 'Held Breath', 0, 'skill', 'common', 'flow', 'moon', 4, { energy: 1 }, { energy: 2 }),
  C('pinebark', 'Pine Bark', 1, 'skill', 'common', 'stone', 'pine', 5, { block: 4, thorns: 3 }, { block: 6, thorns: 5 }),
  C('ashrain', 'Ash Rain', 1, 'skill', 'common', 'storm', 'rain', 0, { bleed: 4, aoe: 1 }, { bleed: 6 }),
  C('mountain', 'Mountain Splitter', 2, 'attack', 'common', 'stone', 'mountain', 1, { dmg: 13 }, { dmg: 17 }),
  C('needlestab', 'Needle Stab', 1, 'attack', 'common', 'storm', 'crane', 2, { dmg: 6, vuln: 1 }, { dmg: 8, vuln: 2 }),
  C('mistveil', 'Mist Veil', 1, 'skill', 'common', 'flow', 'mist', 3, { block: 5, draw: 1 }, { block: 8, draw: 1 }),
  C('petalflurry', 'Petal Flurry', 1, 'attack', 'common', 'flow', 'petals', 2, { dmg: 3, hits: 3 }, { dmg: 4 }),
  C('teaceremony', 'Tea Ceremony', 1, 'skill', 'common', 'stone', 'teahouse', 5, { heal: 4, block: 4 }, { heal: 6, block: 6 }),
  C('thunderclap', 'Thunderclap', 1, 'attack', 'common', 'storm', 'lightning', 4, { dmg: 8 }, { dmg: 11 }),
  C('bamboospear', 'Bamboo Spear', 1, 'attack', 'common', 'stone', 'bamboo', 5, { dmg: 6, block: 3 }, { dmg: 8, block: 5 }),
  C('foxfire', 'Foxfire Flicker', 0, 'skill', 'common', 'storm', 'foxfire', 0, { bleed: 2 }, { bleed: 4 }),
  C('sandals', 'Straw Sandals', 0, 'skill', 'common', 'flow', 'bridge', 3, { block: 3, draw: 1, exhaust: 1 }, { block: 5 }),
  // ---------------- uncommons (20) ----------------
  C('twinfangs', 'Twin Fangs', 2, 'attack', 'uncommon', 'storm', 'slash', 0, { dmg: 8, hits: 2 }, { dmg: 10 }),
  C('paperwall', 'Paper Wall', 2, 'skill', 'uncommon', 'stone', 'torii', 1, { block: 14, draw: 1 }, { block: 18, draw: 1 }),
  C('bloodink', 'Blood Ink', 1, 'power', 'uncommon', 'storm', 'rain', 0, { bleed: 2, aoe: 1, thorns: 2 }, { bleed: 3, thorns: 3 }),
  C('secondwind', 'Second Wind', 1, 'power', 'uncommon', 'flow', 'wind', 3, { energyPerTurn: 1 }, { cost: 0 }),
  C('swordmaster', 'Swordmaster Stance', 1, 'skill', 'uncommon', 'storm', 'mountain', 4, { str: 2 }, { str: 3 }),
  C('thornhedge', 'Thorn Hedge', 2, 'power', 'uncommon', 'stone', 'pine', 5, { thorns: 5 }, { thorns: 7, cost: 1 }),
  C('crimsonrain', 'Crimson Rain', 2, 'attack', 'uncommon', 'storm', 'rain', 0, { dmg: 7, bleed: 4, aoe: 1 }, { dmg: 9, bleed: 6 }),
  C('bindingrope', 'Binding Rope', 1, 'skill', 'uncommon', 'stone', 'torii', 1, { weak: 2, vuln: 2 }, { weak: 3, vuln: 3 }),
  C('scroll', 'Stolen Scroll', 1, 'skill', 'uncommon', 'flow', 'scroll', 2, { draw: 3, exhaust: 1 }, { draw: 4 }),
  C('cranepeck', 'Crane Strike', 2, 'attack', 'uncommon', 'flow', 'crane', 3, { dmg: 16, heal: 5 }, { dmg: 20, heal: 7 }),
  C('drumbeat', 'War Drum', 1, 'attack', 'uncommon', 'stone', 'drum', 0, { dmg: 9, weak: 1, aoe: 1 }, { dmg: 12 }),
  C('sakurastorm', 'Sakura Storm', 1, 'skill', 'uncommon', 'flow', 'petals', 2, { weak: 2, aoe: 1, draw: 1 }, { weak: 3 }),
  C('quickdraw', 'Quick Draw', 0, 'skill', 'uncommon', 'flow', 'slash', 4, { energy: 1, draw: 1, exhaust: 1 }, { exhaust: 0 }),
  C('turtleshell', 'Turtle Shell', 2, 'power', 'uncommon', 'stone', 'wave', 5, { regen: 3 }, { regen: 4, cost: 1 }),
  C('arrowvolley', 'Arrow Volley', 2, 'attack', 'uncommon', 'storm', 'arrows', 1, { dmg: 4, hits: 4 }, { dmg: 5 }),
  C('riceballs', 'Rice Balls', 1, 'skill', 'uncommon', 'stone', 'teahouse', 5, { heal: 8, exhaust: 1 }, { heal: 12 }),
  C('watermill', 'Waterwheel', 2, 'power', 'uncommon', 'flow', 'wave', 3, { drawPerTurn: 1 }, { cost: 1 }),
  C('shattermoon', 'Shatter the Moon', 1, 'attack', 'uncommon', 'storm', 'moon', 4, { dmg: 10, vuln: 2 }, { dmg: 13, vuln: 3 }),
  C('koileap', 'Koi Leap', 1, 'attack', 'uncommon', 'flow', 'koi', 0, { dmg: 5, draw: 2 }, { dmg: 7, draw: 2 }),
  C('ironfan', 'Iron Fan', 1, 'skill', 'uncommon', 'stone', 'fan', 2, { block: 7, thorns: 2 }, { block: 10, thorns: 3 }),
  // ---------------- rares (14) ----------------
  C('inkbound', 'INKBOUND', 3, 'attack', 'rare', 'storm', 'slash', 0, { dmg: 14, hits: 3, aoe: 1 }, { dmg: 17 }),
  C('heartofstone', 'Heart of Stone', 2, 'power', 'rare', 'stone', 'mountain', 1, { str: 3, regen: 2 }, { str: 4, regen: 3 }),
  C('moonlitblade', 'Moonlit Blade', 1, 'power', 'rare', 'flow', 'moon', 4, { atkBonus: 3 }, { atkBonus: 4, cost: 0 }),
  C('greatwave', 'The Great Wave', 3, 'attack', 'rare', 'flow', 'wave', 3, { dmg: 11, hits: 2, aoe: 1, vuln: 1 }, { dmg: 14 }),
  C('vermilion', 'Vermilion Wound', 2, 'attack', 'rare', 'storm', 'torii', 0, { dmg: 12, bleed: 8 }, { dmg: 15, bleed: 11 }),
  C('aegisumbrella', 'Aegis Umbrella', 2, 'skill', 'rare', 'stone', 'umbrella', 2, { block: 20, thorns: 4 }, { block: 26, thorns: 6 }),
  C('endlessriver', 'Endless River', 2, 'power', 'rare', 'flow', 'river', 3, { energyPerTurn: 1, drawPerTurn: 1 }, { cost: 1 }),
  C('reaperfan', "Reaper's Fan", 2, 'attack', 'rare', 'storm', 'fan', 4, { dmg: 22, heal: 8 }, { dmg: 28, heal: 11 }),
  C('plagueink', 'Plague Ink', 2, 'skill', 'rare', 'storm', 'rain', 5, { bleed: 10, weak: 2, aoe: 1 }, { bleed: 14, weak: 3 }),
  C('secondbloom', 'Second Bloom', 1, 'skill', 'rare', 'flow', 'petals', 2, { heal: 14, draw: 2, exhaust: 1 }, { heal: 18, draw: 3 }),
  C('thorncrown', 'Crown of Pines', 2, 'power', 'rare', 'stone', 'pine', 5, { thorns: 8, str: 2 }, { thorns: 11, str: 3 }),
  C('sunlance', 'Sun Lance', 2, 'attack', 'rare', 'storm', 'sun', 0, { dmg: 9, hits: 3 }, { dmg: 11 }),
  C('deepwinter', 'Deep Winter', 2, 'skill', 'rare', 'stone', 'snow', 3, { weak: 3, vuln: 3, aoe: 1, block: 10 }, { weak: 4, vuln: 4, block: 14 }),
  C('thousandcranes', 'Thousand Cranes', 3, 'power', 'rare', 'flow', 'crane', 2, { regen: 4, thorns: 4, str: 2 }, { regen: 5, thorns: 6, str: 3, cost: 2 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'katana', 'katana', 'katana', 'katana', 'katana',
  'guard', 'guard', 'guard', 'guard', 'needlestab',
];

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
  if (fx.bleed) parts.push(`Apply ${fx.bleed} Bleed${fx.aoe && !fx.dmg ? ' to ALL' : ''}.`);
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
  return CARDS.filter((c) => c.rarity === rarity);
}
