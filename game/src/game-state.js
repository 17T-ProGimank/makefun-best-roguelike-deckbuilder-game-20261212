// game-state.js — one run of IRONBLOOM: the gardener, the deck, the
// relics and potions, and the seeded stream everything draws from.
import { CONFIG } from './config.js';
import { Rng } from './rng.js';
import { STARTER_DECK } from './cards-data.js';
import { POTIONS, RELICS } from './relics-data.js';
import { generateMap } from './map-gen.js';

let uidCounter = 1;
export function cardInstance(id, up = false) {
  return { uid: uidCounter++, id, up };
}

export function newRun(seed, thorn = 0) {
  const rng = new Rng(seed);
  const state = {
    seed: String(seed), thorn, rng,
    hp: CONFIG.playerHp, maxHp: CONFIG.playerHp,
    gold: CONFIG.startGold,
    deck: STARTER_DECK.map(id => cardInstance(id)),
    relics: [], potions: [],
    potionSlots: CONFIG.potionSlots,
    map: generateMap(rng),
    currentNodeId: null, floor: 0,
    screen: 'map', combat: null, reward: null, shop: null, event: null,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
    phoenixUsed: false, over: false, won: false,
    log: [`The glasshouse door seals behind you. Seed ${seed}.`],
  };
  gainPotion(state, rng.pick(POTIONS).id);
  return state;
}

export function hasRelic(state, id) { return state.relics.includes(id); }

export function gainRelic(state, id) {
  if (hasRelic(state, id)) { gainGold(state, 60); return 'gold'; }
  state.relics.push(id);
  if (id === 'ironribs') { state.maxHp += 14; state.hp += 14; }
  if (id === 'deeppockets') {
    state.potionSlots += 1;
    gainPotion(state, state.rng.pick(POTIONS).id);
  }
  return id;
}

export function randomRelic(state) {
  const pool = RELICS.filter(r => !hasRelic(state, r.id));
  return pool.length ? state.rng.pick(pool).id : null;
}

export function gainPotion(state, id) {
  if (state.potions.length >= state.potionSlots) return false;
  state.potions.push(id);
  return true;
}

export function gainGold(state, amount) {
  const total = hasRelic(state, 'goldenwatering') ? Math.round(amount * 1.4) : amount;
  state.gold += total;
  state.stats.goldEarned += total;
  return total;
}

export function heal(state, amount) {
  const before = state.hp;
  state.hp = Math.min(state.maxHp, state.hp + amount);
  return state.hp - before;
}

// Returns true if the gardener is still standing (Phoenix Seed may intervene).
export function damagePlayer(state, amount) {
  state.hp -= amount;
  if (state.hp <= 0) {
    if (hasRelic(state, 'phoenixseed') && !state.phoenixUsed) {
      state.phoenixUsed = true;
      state.hp = Math.max(1, Math.round(state.maxHp * 0.3));
      state.log.push('The Phoenix Seed cracks open — you bloom again!');
      return true;
    }
    state.hp = 0;
    state.over = true;
    state.won = false;
    return false;
  }
  return true;
}
