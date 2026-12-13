// config.js — every tuning knob for IRONBLOOM in one place.
// Balance was tuned against a greedy-bot harness over seeds 1-200
// (see methodology.md); change numbers here, not in the engine.
export const CONFIG = {
  title: 'IRONBLOOM',
  subtitle: 'Thorns of the Clockwork Glasshouse',
  floors: 8,               // 7 branching floors + the boss floor
  columns: 4,              // widest a floor gets
  playerHp: 92,
  startGold: 99,
  handSize: 5,
  baseEnergy: 3,
  potionSlots: 3,
  restHealFrac: 0.4,
  // Enemy scaling per floor above the first.
  enemyHpPerFloor: 0.03,
  enemyDmgPerFloor: 0.02,
  enemyHpScale: 0.86,
  enemyDmgScale: 0.83,
  mendAfterBattle: 4,      // the gardener patches up between rooms
  // Thorn level (difficulty) multipliers, index 0..3.
  thornHp: [1, 1.12, 1.25, 1.4],
  thornDmg: [1, 1.1, 1.22, 1.35],
  thornNames: ['Seedling', 'Bramble', 'Thicket', 'Ironwood'],
  // Bloom Chain: varied card types in one turn feed the bloom.
  chainTier1: 3,           // attacks +2/hit, block cards +3
  chainTier2: 5,           // +1 Energy and draw 1, once per turn
  chainAtkBonus: 2,
  chainBlockBonus: 3,
  rewardGold: [14, 24],    // normal battle
  eliteGold: [32, 48],
  treasureGold: [45, 75],
  shop: { common: 48, uncommon: 78, rare: 145, relic: 150, potion: 52, remove: 75 },
  rarityWeights: { common: 62, uncommon: 30, rare: 8 },
  eliteRarityWeights: { common: 34, uncommon: 44, rare: 22 },
};
