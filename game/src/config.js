// config.js — every balance constant for Glasshouse of Thorns in one place,
// so tuning a run never means hunting through the engine.
export const CONFIG = {
  title: 'GLASSHOUSE OF THORNS',
  subtitle: 'a clockwork conservatory deckbuilder',
  floors: 8,                 // floors 1..7 are choices, floor 8 is the boss
  playerMaxHp: 80,
  startGold: 99,
  baseEnergy: 3,
  handSize: 5,
  potionSlots: 2,
  rewardChoices: 3,
  restHealFraction: 0.35,     // rest heals 35% of max HP
  shopRemoveCost: 75,
  eliteRelicChance: 1,       // elites always drop a relic
  potionDropChance: 0.35,
  battleGold: [12, 24],
  eliteGold: [28, 42],
  bossGold: 120,
  // Enemy HP and damage grow by this factor per floor past the first.
  floorHpScale: 0.05,
  floorDmgScale: 0.04,
  // Card-reward rarity odds shift upward as the run deepens.
  rareBase: 0.06,
  rarePerFloor: 0.014,
  uncommonChance: 0.4,
  scorePerFloor: 250,
  scorePerCard: 15,
  scorePerRelic: 200,
  scoreWinBonus: 2000,
};

export const NODE_META = {
  battle: { icon: '⚔', label: 'Pest Battle', hint: 'Fight pest-machines. Win gold and a card.' },
  elite:  { icon: '♛', label: 'Elite Pest', hint: 'A tougher machine. Drops a relic.' },
  rest:   { icon: '✿', label: 'Potting Bench', hint: 'Heal 30% or upgrade a card.' },
  shop:   { icon: '⚖', label: 'Seed Merchant', hint: 'Buy cards, a relic, potions. Remove a card.' },
  event:  { icon: '?', label: 'Strange Bloom', hint: 'Something is growing here. Choose carefully.' },
  boss:   { icon: '⚙', label: 'The Rootbound Engine', hint: 'The heart of the infestation. End it.' },
};

export const STATUS_META = {
  strength:   { icon: '💪', label: 'Strength', good: true,  text: 'Attacks deal +N damage.' },
  thorns:     { icon: '🌵', label: 'Thorns', good: true,  text: 'Attackers take N damage.' },
  poison:     { icon: '☠', label: 'Poison', good: false, text: 'Takes N damage at turn start, then N drops by 1.' },
  weak:       { icon: '🌀', label: 'Weak', good: false, text: 'Attacks deal 25% less damage.' },
  vulnerable: { icon: '🎯', label: 'Vulnerable', good: false, text: 'Takes 50% more attack damage.' },
  frail:      { icon: '🥀', label: 'Frail', good: false, text: 'Block gained is reduced by 25%.' },
  regen:      { icon: '🌱', label: 'Regen', good: true,  text: 'Heals N at turn start, then N drops by 1.' },
  plated:     { icon: '🛡', label: 'Plated', good: true,  text: 'Gains N Block at turn start.' },
};

export const RARITY_COLORS = {
  starter: '#9db8a4', common: '#cfe3d2', uncommon: '#7fd4c1', rare: '#ffc857',
};
