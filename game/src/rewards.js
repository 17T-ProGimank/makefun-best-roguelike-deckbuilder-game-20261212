// rewards.js — everything won between fights: card rewards, relics, potions,
// the seed merchant's stock, potting-bench rest, and strange-bloom events.
import { CONFIG } from './config.js';
import { REWARD_POOL, cardDef } from './cards.js';
import { addGold, addRelic, heal, hasRelic, addCardToDeck } from './state.js';

export const RELICS = [
  { id: 'wateringCan', icon: '🚿', name: 'Brass Watering Can', text: 'Start each combat with +1 Energy.' },
  { id: 'ironPot', icon: '🪴', name: 'Iron Flowerpot', text: 'Start each combat with 8 Block.' },
  { id: 'briarCirclet', icon: '🌿', name: 'Briar Circlet', text: 'Start each combat with 3 Thorns.' },
  { id: 'brassShears', icon: '✂', name: 'Gilded Shears', text: 'Start each combat with +1 Strength.' },
  { id: 'glassSlipper', icon: '👠', name: 'Glass Slipper', text: 'Draw 1 extra card each turn.' },
  { id: 'solarCell', icon: '☀', name: 'Solar Cell', text: 'Gain +1 Energy every turn.' },
  { id: 'mossCloak', icon: '🧥', name: 'Moss Cloak', text: 'Keep half your Block between turns.' },
  { id: 'vampireRose', icon: '🌹', name: 'Vampire Rose', text: 'Heal 2 HP whenever an enemy dies.' },
  { id: 'compostTea', icon: '🍵', name: 'Compost Tea', text: 'Heal 4 HP after each combat.' },
  { id: 'luckyAcorn', icon: '🌰', name: 'Lucky Acorn', text: 'Earn 25% more gold from battles.' },
  { id: 'brassHeart', icon: '💛', name: 'Brass Heart', text: '+12 Max HP, healed immediately.' },
  { id: 'seedPurse', icon: '👛', name: 'Seed Purse', text: 'Gain 60 gold immediately.' },
  { id: 'potionBelt', icon: '🧪', name: 'Potion Belt', text: 'Carry one extra potion.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'emberTonic', icon: '🔥', name: 'Ember Tonic', target: 'enemy', text: 'Deal 14 damage.', fx: { dmg: 14 } },
  { id: 'acidFlask', icon: '🧪', name: 'Acid Flask', target: 'all', text: 'Apply 6 Poison to ALL enemies.', fx: { poison: 6 } },
  { id: 'barkBrew', icon: '🪵', name: 'Bark Brew', target: 'self', text: 'Gain 14 Block.', fx: { block: 14 } },
  { id: 'sunDew', icon: '💧', name: 'Sun Dew', target: 'self', text: 'Gain 2 Energy and draw 2.', fx: { energy: 2, draw: 2 } },
  { id: 'giantSap', icon: '🍯', name: 'Giant Sap', target: 'self', text: 'Gain 2 Strength.', fx: { str: 2 } },
  { id: 'springWater', icon: '⛲', name: 'Spring Water', target: 'self', text: 'Heal 12 HP.', fx: { heal: 12 } },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

function rollRarity(run) {
  const rare = CONFIG.rareBase + run.floor * CONFIG.rarePerFloor;
  const roll = run.rng.next();
  if (roll < rare) return 'rare';
  if (roll < rare + CONFIG.uncommonChance) return 'uncommon';
  return 'common';
}

// Three distinct card ids to choose from, rarity odds deepening with floor.
export function rollCardRewards(run, count = CONFIG.rewardChoices) {
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < 60) {
    const rarity = rollRarity(run);
    const pool = REWARD_POOL.filter((c) => c.rarity === rarity && !out.includes(c.id));
    if (pool.length) out.push(run.rng.pick(pool).id);
  }
  return out;
}

export function rollRelic(run) {
  const pool = RELICS.filter((r) => !hasRelic(run, r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}
export function rollPotion(run) { return run.rng.pick(POTIONS).id; }

// Pay out a won combat: gold now, relic/potion added if there is room,
// card choices returned for the player to pick from.
export function grantCombatRewards(run) {
  const c = run.combat;
  const kind = c ? c.nodeType : 'battle';
  const range = kind === 'boss' ? [CONFIG.bossGold, CONFIG.bossGold]
    : kind === 'elite' ? CONFIG.eliteGold : CONFIG.battleGold;
  let gold = run.rng.int(range[0], range[1]);
  if (hasRelic(run, 'luckyAcorn')) gold = Math.round(gold * 1.25);
  addGold(run, gold);
  run.stats.battlesWon++;
  if (kind === 'elite') run.stats.elitesWon++;
  let healed = 0;
  if (hasRelic(run, 'compostTea')) healed = heal(run, 4);
  let relic = null;
  if (kind === 'elite' || kind === 'boss') {
    relic = rollRelic(run);
    if (relic) addRelic(run, relic);
  }
  let potion = null;
  if (run.rng.chance(CONFIG.potionDropChance)) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) { potion = rollPotion(run); run.potions[slot] = potion; }
  }
  return { gold, healed, relic, potion, cards: rollCardRewards(run), kind };
}

// ---- shop ----
export function cardPrice(run, cardId) {
  const rarity = cardDef({ id: cardId }).rarity;
  const base = rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55;
  return Math.round(base * run.rng.next() * 0.2 + base * 0.9);
}
export function makeShopStock(run) {
  const cards = rollCardRewards(run, 4).map((id) => ({ id, price: cardPrice(run, id), sold: false }));
  // One guaranteed uncommon-or-better slot so the shop always tempts.
  const relicId = rollRelic(run);
  const potions = [rollPotion(run), rollPotion(run)].map((id) => ({ id, price: run.rng.int(38, 55), sold: false }));
  return {
    cards, potions,
    relic: relicId ? { id: relicId, price: run.rng.int(150, 190), sold: false } : null,
    removePrice: CONFIG.shopRemoveCost, removed: false,
  };
}

// ---- rest ----
export function restHealAmount(run) {
  return Math.round(run.maxHp * CONFIG.restHealFraction);
}

// ---- events: each choice applies immediately and returns outcome text ----
export const EVENTS = [
  {
    id: 'fountain', icon: '⛲', title: 'The Singing Fountain',
    text: 'A fountain hums in four-part harmony. Its water glitters with brass filings and something sweeter.',
    choices: [
      { label: 'Drink deeply', hint: 'Heal 14 HP', apply: (run) => `Warmth spreads through your pipes. Healed ${heal(run, 14)} HP.` },
      { label: 'Bottle the water', hint: 'Gain a random potion', apply: (run) => {
          const slot = run.potions.indexOf(null);
          if (slot < 0) return 'Your belt is full; the water slips through your fingers.';
          const p = rollPotion(run); run.potions[slot] = p;
          return `You bottle a ${POTION_BY_ID[p].name}.`;
        } },
      { label: 'Toss in a coin and wish', hint: 'Lose 15 gold, maybe gain a relic', apply: (run) => {
          if (run.gold < 15) return 'You have no coin to spare. The fountain hums on, indifferent.';
          run.gold -= 15;
          if (run.rng.chance(0.45)) { const r = rollRelic(run); if (r) { addRelic(run, r); return `The water parts: ${RELIC_BY_ID[r].icon} ${RELIC_BY_ID[r].name}!`; } }
          return 'The coin sinks. The harmony gains a fifth part, briefly.';
        } },
    ],
  },
  {
    id: 'shrine', icon: '🗿', title: 'Shrine of the First Gardener',
    text: 'A mossy statue holds out two hands: one with a whetstone, one empty and waiting.',
    choices: [
      { label: 'Sharpen a card', hint: 'Upgrade a random card', apply: (run) => {
          const pool = run.deck.filter((c) => !c.upgraded);
          if (!pool.length) return 'Every card already gleams.';
          const card = run.rng.pick(pool); card.upgraded = true;
          return `${cardDef(card).name} is honed to a finer edge.`;
        } },
      { label: 'Offer blood-oil', hint: 'Lose 8 HP, gain 70 gold', apply: (run) => {
          run.hp = Math.max(1, run.hp - 8); addGold(run, 70);
          return 'The statue weeps gold coins. (+70 gold, -8 HP)';
        } },
      { label: 'Walk away', hint: 'Nothing happens', apply: () => 'Some shrines are best left sleeping.' },
    ],
  },
  {
    id: 'hive', icon: '🐝', title: 'The Clockwork Hive',
    text: 'Brass bees orbit a hive that ticks. They seem… negotiable.',
    choices: [
      { label: 'Trade seeds for honey', hint: 'Lose a random card, gain 90 gold', apply: (run) => {
          if (run.deck.length <= 5) return 'You clutch your few seeds and back away.';
          const i = run.rng.int(0, run.deck.length - 1);
          const [gone] = run.deck.splice(i, 1); addGold(run, 90);
          return `The bees accept ${cardDef(gone).name}. (+90 gold)`;
        } },
      { label: 'Eat the honey', hint: 'Heal 10, gain a card', apply: (run) => {
          const h = heal(run, 10);
          const id = rollCardRewards(run, 1)[0];
          if (id) addCardToDeck(run, id);
          return `Clockwork honey! Healed ${h}, and an idea takes root: ${id ? cardDef({ id }).name : 'nothing'}.`;
        } },
      { label: 'Run', hint: 'Lose 5 HP to stings', apply: (run) => {
          run.hp = Math.max(1, run.hp - 5);
          return 'Diplomacy fails. (-5 HP)';
        } },
    ],
  },
  {
    id: 'roots', icon: '🫚', title: 'Roots in the Boiler Room',
    text: 'Thick roots have cracked the boiler. Steam sighs through the gaps like a held note.',
    choices: [
      { label: 'Graft the roots to yourself', hint: '+6 Max HP, lose 6 HP', apply: (run) => {
          run.maxHp += 6; run.hp = Math.max(1, run.hp - 6);
          return 'You are more garden than machine now. (+6 Max HP)';
        } },
      { label: 'Burn them for fuel', hint: 'Gain a rare-ish card', apply: (run) => {
          const pool = REWARD_POOL.filter((c) => c.rarity !== 'common');
          const card = run.rng.pick(pool); addCardToDeck(run, card.id);
          return `The fire shows you a technique: ${card.name} joins your deck.`;
        } },
      { label: 'Patch the boiler', hint: 'Gain 45 gold', apply: (run) => {
          addGold(run, 45);
          return 'The engineer-ghost tips you 45 gold.';
        } },
    ],
  },
];

export function rollEvent(run) { return run.rng.pick(EVENTS); }
