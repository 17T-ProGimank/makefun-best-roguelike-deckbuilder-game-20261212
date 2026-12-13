// shop-events.js — the merchant's stall, the rest bench, and the strange
// little encounters hiding between the panes. Event outcomes are real
// state changes, applied by applyEventChoice.
import { CONFIG } from './config.js';
import { CARD_BY_ID, cardsByRarity } from './cards-data.js';
import { POTIONS } from './relics-data.js';
import { cardInstance, gainGold, gainPotion, gainRelic, hasRelic, heal, randomRelic, damagePlayer } from './game-state.js';
import { rollCardChoices } from './rewards.js';

export function price(state, base) {
  return hasRelic(state, 'mercantile') ? Math.round(base * 0.75) : base;
}

export function makeShop(state) {
  const cards = rollCardChoices(state, 'elite').concat(rollCardChoices(state, 'battle'))
    .slice(0, 5)
    .map(inst => ({ inst, cost: price(state, CONFIG.shop[instRarity(inst)]), sold: false }));
  const relicId = randomRelic(state);
  const potions = [0, 1].map(() => ({
    id: state.rng.pick(POTIONS).id, cost: price(state, CONFIG.shop.potion), sold: false,
  }));
  return {
    cards, potions,
    relic: relicId ? { id: relicId, cost: price(state, CONFIG.shop.relic), sold: false } : null,
    removeCost: price(state, CONFIG.shop.remove), removed: false,
  };
}
function instRarity(inst) { return CARD_BY_ID[inst.id].rarity; }

export function buyCard(state, i) {
  const item = state.shop.cards[i];
  if (!item || item.sold || state.gold < item.cost) return false;
  state.gold -= item.cost; item.sold = true;
  state.deck.push(item.inst);
  return true;
}
export function buyRelic(state) {
  const item = state.shop.relic;
  if (!item || item.sold || state.gold < item.cost) return false;
  state.gold -= item.cost; item.sold = true;
  gainRelic(state, item.id);
  return true;
}
export function buyPotion(state, i) {
  const item = state.shop.potions[i];
  if (!item || item.sold || state.gold < item.cost) return false;
  if (!gainPotion(state, item.id)) return false;
  state.gold -= item.cost; item.sold = true;
  return true;
}
export function removeCardAt(state, deckIdx) {
  if (state.shop.removed || state.gold < state.shop.removeCost) return false;
  if (deckIdx < 0 || deckIdx >= state.deck.length) return false;
  state.gold -= state.shop.removeCost;
  state.shop.removed = true;
  state.deck.splice(deckIdx, 1);
  return true;
}

export function restHeal(state) {
  return heal(state, Math.round(state.maxHp * CONFIG.restHealFrac));
}
export function restUpgrade(state, deckIdx) {
  const inst = state.deck[deckIdx];
  if (!inst || inst.up) return false;
  inst.up = true;
  return true;
}

// ---- events: each choice carries an effect key the engine resolves ----
export const EVENTS = [
  { id: 'fountain', title: 'The Sap Fountain', glyph: '♒',
    text: 'Golden sap bubbles from a cracked cherub. It smells of honey and hot iron.',
    choices: [
      { label: 'Drink deep — heal 22 HP', fx: 'heal22' },
      { label: 'Bottle it — gain a random potion and 30 gold', fx: 'bottle' },
      { label: 'Leave it be', fx: 'leave' }] },
  { id: 'shrine', title: 'Shrine of the First Gardener', glyph: '✿',
    text: 'A stone gardener kneels forever, shears raised. Offerings of bent gears ring the plinth.',
    choices: [
      { label: 'Offer 50 gold — gain a random relic', fx: 'offerRelic' },
      { label: 'Pray — upgrade a random card', fx: 'prayUpgrade' },
      { label: 'Take the offerings — gain 70 gold, lose 6 HP', fx: 'steal' }] },
  { id: 'beehive', title: 'The Clockwork Beehive', glyph: '⬡',
    text: 'Brass bees tick in perfect time around a hive of amber glass. The honey inside glows.',
    choices: [
      { label: 'Smoke them out — gain 55 gold', fx: 'honey' },
      { label: 'Reach in bare-handed — heal 14, lose 8 HP', fx: 'reachIn' },
      { label: 'Walk on quietly', fx: 'leave' }] },
  { id: 'mirror', title: 'The Pruning Mirror', glyph: '◇',
    text: 'Your reflection holds shears you do not remember picking up. It offers a trade.',
    choices: [
      { label: 'Trade — remove a random card from your deck', fx: 'mirrorRemove' },
      { label: 'Shatter it — gain 40 gold, lose 5 HP', fx: 'shatter' },
      { label: 'Bow and leave', fx: 'leave' }] },
  { id: 'seedling', title: 'A Seedling in the Dark', glyph: '♣',
    text: 'Something green and hopeful pushes through a cracked pane, far from any soil.',
    choices: [
      { label: 'Feed it your warmth — lose 7 HP, +8 Max HP', fx: 'feedSeedling' },
      { label: 'Transplant it — gain a random card', fx: 'transplant' },
      { label: 'Leave it to the dark', fx: 'leave' }] },
  { id: 'duelist', title: 'The Tin Duelist', glyph: '⚔',
    text: 'A fencing automaton bows from a rose arch. "One touch," it clicks. "Winner takes the purse."',
    choices: [
      { label: 'Duel — 50/50: gain 90 gold or lose 12 HP', fx: 'duel' },
      { label: 'Decline politely', fx: 'leave' }] },
  { id: 'rain', title: 'Indoor Rain', glyph: '☂',
    text: 'A burst pipe rains warm water over a bed of singing tulips. The air tastes of copper.',
    choices: [
      { label: 'Rest in the rain — heal 16 HP', fx: 'rainHeal' },
      { label: 'Fill your pockets — gain 45 gold', fx: 'rainGold' },
      { label: 'Keep moving', fx: 'leave' }] },
  { id: 'forge', title: 'The Abandoned Forge', glyph: '♨',
    text: 'Coals still glow in a gardener\'s forge. Your shears could sing again — for a price in blood.',
    choices: [
      { label: 'Reforge — upgrade 2 random cards, lose 6 HP', fx: 'reforge' },
      { label: 'Take the coals — gain a Furnace Oil potion', fx: 'coals' },
      { label: 'Leave the forge cold', fx: 'leave' }] },
];

export function pickEvent(state) {
  return state.rng.pick(EVENTS);
}

export function applyEventChoice(state, event, choiceIdx) {
  const fx = event.choices[choiceIdx].fx;
  const rng = state.rng;
  switch (fx) {
    case 'heal22': return `You heal ${heal(state, 22)} HP.`;
    case 'bottle': gainPotion(state, rng.pick(POTIONS).id); gainGold(state, 30); return 'Bottled. +30 gold.';
    case 'offerRelic': {
      if (state.gold < 50) return 'You cannot afford the offering.';
      state.gold -= 50;
      const id = randomRelic(state);
      if (id) gainRelic(state, id);
      return 'The shrine accepts. A relic is yours.';
    }
    case 'prayUpgrade': {
      const pool = state.deck.filter(c => !c.up);
      if (pool.length) rng.pick(pool).up = true;
      return 'Your shears feel sharper. A card is upgraded.';
    }
    case 'steal': gainGold(state, 70); damagePlayer(state, 6); return '+70 gold. The thorns object (−6 HP).';
    case 'honey': gainGold(state, 55); return 'Smoked and harvested. +55 gold.';
    case 'reachIn': heal(state, 14); damagePlayer(state, 8); return 'Sweet and stinging. Heal 14, −8 HP.';
    case 'mirrorRemove': {
      if (state.deck.length > 5) state.deck.splice(rng.int(0, state.deck.length - 1), 1);
      return 'Your reflection keeps one of your cards.';
    }
    case 'shatter': gainGold(state, 40); damagePlayer(state, 5); return '+40 gold, −5 HP.';
    case 'feedSeedling': damagePlayer(state, 7); state.maxHp += 8; heal(state, 8); return '+8 Max HP.';
    case 'transplant': {
      const card = rng.pick(cardsByRarity(rng.weighted({ common: 55, uncommon: 35, rare: 10 })));
      state.deck.push(cardInstance(card.id));
      return `A new card joins your deck: ${card.name}.`;
    }
    case 'duel':
      if (rng.chance(0.5)) { gainGold(state, 90); return 'Touché! +90 gold.'; }
      damagePlayer(state, 12); return 'The tin duelist wins. −12 HP.';
    case 'rainHeal': return `You heal ${heal(state, 16)} HP.`;
    case 'rainGold': gainGold(state, 45); return '+45 gold.';
    case 'reforge': {
      const pool = rng.shuffle(state.deck.filter(c => !c.up)).slice(0, 2);
      pool.forEach(c => { c.up = true; });
      damagePlayer(state, 6);
      return `${pool.length} card(s) upgraded, −6 HP.`;
    }
    case 'coals': gainPotion(state, 'firepot'); return 'A Furnace Oil potion, still warm.';
    default: return 'You walk on.';
  }
}
