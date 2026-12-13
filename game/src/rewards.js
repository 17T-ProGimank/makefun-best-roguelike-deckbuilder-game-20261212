// rewards.js — what a cleared room pays out: gold, a choice of cards,
// sometimes a relic or potion. Elite rooms always drop a relic.
import { CONFIG } from './config.js';
import { cardsByRarity } from './cards-data.js';
import { POTIONS } from './relics-data.js';
import { gainGold, gainPotion, gainRelic, randomRelic, cardInstance } from './game-state.js';

export function rollCardChoices(state, kind) {
  const weights = kind === 'elite' || kind === 'boss'
    ? CONFIG.eliteRarityWeights : CONFIG.rarityWeights;
  const choices = [];
  let guard = 0;
  while (choices.length < 3 && guard++ < 60) {
    const rarity = state.rng.weighted(weights);
    const card = state.rng.pick(cardsByRarity(rarity));
    if (!choices.some(ch => ch.id === card.id)) choices.push(cardInstance(card.id));
  }
  return choices;
}

// Called when a combat is won. Mutates gold/relic/potion immediately and
// returns the card choice for the reward screen.
export function combatReward(state, kind) {
  const goldRange = kind === 'elite' ? CONFIG.eliteGold : CONFIG.rewardGold;
  const gold = gainGold(state, state.rng.int(goldRange[0], goldRange[1]));
  let relic = null;
  if (kind === 'elite' || kind === 'boss') {
    relic = randomRelic(state);
    if (relic) gainRelic(state, relic);
  }
  let potion = null;
  if (state.rng.chance(0.35)) {
    const id = state.rng.pick(POTIONS).id;
    if (gainPotion(state, id)) potion = id;
  }
  return { gold, relic, potion, choices: rollCardChoices(state, kind), kind };
}

export function treasureReward(state) {
  const gold = gainGold(state, state.rng.int(CONFIG.treasureGold[0], CONFIG.treasureGold[1]));
  const relic = randomRelic(state);
  if (relic) gainRelic(state, relic);
  return { gold, relic, potion: null, choices: rollCardChoices(state, 'elite'), kind: 'treasure' };
}
