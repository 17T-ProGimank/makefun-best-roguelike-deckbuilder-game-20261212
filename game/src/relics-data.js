// relics-data.js — relics (permanent run passives) and potions.
// Relic hooks are read by combat-engine / game-state by id; the `text`
// here is what the HUD tooltip shows.
const R = (id, name, glyph, text) => ({ id, name, glyph, text });
export const RELICS = [
  R('brassheart', 'Brass Heart', '♥', 'Start each combat with 8 Block.'),
  R('sunlens', 'Sun Lens', '☀', 'Start each combat with 1 Strength.'),
  R('seedvault', 'Seed Vault', '✿', 'Draw +1 card on the first turn of combat.'),
  R('thornring', 'Thorn Ring', '♠', 'Start each combat with 3 Thorns.'),
  R('goldenwatering', 'Golden Watering Can', '♒', 'Gain 40% more gold.'),
  R('mossboots', 'Moss Boots', '♣', 'Heal 6 HP after each battle.'),
  R('pressuregauge', 'Pressure Gauge', '◐', '+1 Energy on the first turn of combat.'),
  R('venomstill', 'Venom Still', '☠', 'Your Poison deals +1 damage per tick.'),
  R('ironribs', 'Iron Ribs', '▦', '+14 Max HP (heal 14 now).'),
  R('mercantile', 'Mercantile Gear', '⚙', 'Shop prices are 25% lower.'),
  R('bloomcharm', 'Bloom Charm', '❀', 'Bloom Chain tier 1 also draws a card.'),
  R('glassrose', 'Glass Rose', '✧', 'Start each combat with 2 Regen.'),
  R('whetstone', 'Whetstone', '†', 'Attacks deal +1 damage.'),
  R('secondhand', 'Second Hand', '⟳', 'Every 3rd turn, gain 1 Energy.'),
  R('phoenixseed', 'Phoenix Seed', '♨', 'Once per run, survive death at 30% HP.'),
  R('deeppockets', 'Deep Pockets', '⬡', '+1 potion slot, gain a random potion.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));

const P = (id, name, glyph, hue, text, fx) => ({ id, name, glyph, hue, text, fx });
export const POTIONS = [
  P('healpot', 'Sap Tonic', '✚', 120, 'Heal 16 HP.', { heal: 16 }),
  P('energypot', 'Steam Phial', '♨', 25, 'Gain 2 Energy.', { energy: 2 }),
  P('blockpot', 'Bark Brew', '⛨', 40, 'Gain 14 Block.', { block: 14 }),
  P('strpot', 'Fertilizer Flask', 'Ψ', 90, 'Gain 3 Strength.', { str: 3 }),
  P('poisonpot', 'Venom Bomb', '☠', 140, 'Apply 9 Poison to ALL enemies.', { poison: 9, aoe: 1 }),
  P('drawpot', 'Pollen Snuff', '❀', 55, 'Draw 3 cards.', { draw: 3 }),
  P('firepot', 'Furnace Oil', '✵', 15, 'Deal 16 damage to ALL enemies.', { dmg: 16, aoe: 1 }),
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map(p => [p.id, p]));
