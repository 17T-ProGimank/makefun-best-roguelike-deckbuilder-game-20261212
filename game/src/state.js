// state.js — the run: everything that persists between nodes. Combat state
// hangs off run.combat while a fight lasts; the deck here is the master list
// that combat copies into draw/hand/discard piles.
import { CONFIG } from './config.js';
import { makeRng } from './random.js';
import { makeCard, starterDeck } from './cards.js';
import { generateMap } from './map.js';

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    hp: CONFIG.playerMaxHp,
    maxHp: CONFIG.playerMaxHp,
    gold: CONFIG.startGold,
    deck: starterDeck().map((id) => makeCard(id)),
    relics: [],              // relic ids, see rewards.js RELICS
    potions: [null, null],   // potion ids or null, see rewards.js POTIONS
    map: generateMap(rng),
    currentNodeId: null,
    floor: 0,                // floor of the node last entered (0 = not started)
    combat: null,
    startedAt: Date.now(),
    stats: {
      battlesWon: 0, elitesWon: 0, cardsPlayed: 0, damageDealt: 0,
      damageTaken: 0, goldEarned: 0, nodesVisited: 0, turnsTaken: 0,
    },
    over: null,              // 'win' | 'death' once the run ends
  };
}

export function hasRelic(run, id) { return run.relics.includes(id); }

export function addRelic(run, id) {
  if (hasRelic(run, id)) return false;
  run.relics.push(id);
  // A few relics pay out the moment they are picked up.
  if (id === 'brassHeart') { run.maxHp += 12; run.hp += 12; }
  if (id === 'seedPurse') { run.gold += 60; run.stats.goldEarned += 60; }
  if (id === 'potionBelt') run.potions.push(null);
  return true;
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function addGold(run, amount) {
  run.gold += amount;
  if (amount > 0) run.stats.goldEarned += amount;
}

export function addCardToDeck(run, cardId, upgraded = false) {
  const card = makeCard(cardId, upgraded);
  run.deck.push(card);
  return card;
}

export function removeCardFromDeck(run, uid) {
  const i = run.deck.findIndex((c) => c.uid === uid);
  if (i >= 0) run.deck.splice(i, 1);
  return i >= 0;
}

// Score shown on the win/death screens: depth, build size, and the win bonus.
export function runScore(run) {
  return run.floor * CONFIG.scorePerFloor +
    run.deck.length * CONFIG.scorePerCard +
    run.relics.length * CONFIG.scorePerRelic +
    run.stats.battlesWon * 100 +
    (run.over === 'win' ? CONFIG.scoreWinBonus : 0) +
    Math.max(0, run.hp) * 5;
}

export function runElapsedSeconds(run) {
  return Math.max(0, Math.round((Date.now() - run.startedAt) / 1000));
}
