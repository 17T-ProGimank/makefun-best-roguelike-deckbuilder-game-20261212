// relics.js — 16 relics, 7 potions, 8 roadside events. Relic effects are
// flags the engine checks at named moments (combat start, victory, shop…).
const R = (id, name, glyph, price, text, fx) => ({ id, name, glyph, price, text, fx });
export const RELICS = [
  R('jade-magatama', 'Jade Magatama', '◉', 150, 'Start each combat with 8 Block.', { startBlock: 8 }),
  R('iron-sandals', 'Iron Sandals', '♟', 140, '+1 Energy on the first turn of combat.', { firstEnergy: 1 }),
  R('fox-mask', 'Fox Mask', '♠', 170, 'Start each combat with 2 Storm pips.', { startStorm: 2 }),
  R('river-stone', 'River Stone', '●', 130, 'Start each combat with 2 Flow pips.', { startFlow: 2 }),
  R('pine-seal', 'Pine Seal', '♣', 130, 'Start each combat with 2 Stone pips.', { startStone: 2 }),
  R('whetstone', 'Whetstone', '◆', 180, 'Start each combat with 1 Strength.', { startStr: 1 }),
  R('paper-crane', 'Paper Crane', '✈', 150, 'Draw +1 card on the first turn.', { firstDraw: 1 }),
  R('golden-bell', 'Golden Bell', '♪', 160, 'Gain 25% more gold from battles.', { goldBonus: 0.25 }),
  R('blood-vial', 'Blood Vial', '♥', 170, 'Heal 6 HP after every battle.', { healAfter: 6 }),
  R('turtle-comb', 'Turtle Comb', '▦', 190, '+12 Max HP. Heal 12 now.', { maxHp: 12 }),
  R('merchant-abacus', 'Merchant Abacus', '▤', 140, 'Shop prices are 20% lower.', { shopDiscount: 0.2 }),
  R('thorn-charm', 'Thorn Charm', '✿', 160, 'Start each combat with 3 Thorns.', { startThorns: 3 }),
  R('moon-mirror', 'Moon Mirror', '☾', 200, 'Your first Attack each combat deals +6.', { firstAtk: 6 }),
  R('ink-bottle', 'Bottomless Ink Bottle', '⬟', 180, 'Bleed you apply is +1.', { bleedBonus: 1 }),
  R('traveler-cloak', "Traveler's Cloak", '▲', 150, 'Resting heals 50% more.', { restBonus: 0.5 }),
  R('sun-medal', 'Sun Medal', '☀', 210, '+1 Energy every turn. Enemies have +10% HP.', { energyPerTurn: 1, enemyHp: 0.1 }),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

const P = (id, name, glyph, color, price, text, fx) => ({ id, name, glyph, color, price, text, fx });
export const POTIONS = [
  P('sake', 'Healing Sake', '♥', '#c0392b', 50, 'Heal 18 HP.', { heal: 18 }),
  P('storm-tea', 'Storm Tea', '⚡', '#d9a441', 55, 'Gain 2 Energy.', { energy: 2 }),
  P('ink-bomb', 'Ink Bomb', '●', '#2b3a55', 60, 'Deal 16 damage to ALL enemies.', { dmgAll: 16 }),
  P('stone-skin', 'Stone Skin Draught', '▦', '#5a6b4a', 50, 'Gain 16 Block.', { block: 16 }),
  P('bleed-oil', 'Bleed Oil', '✦', '#8c2b22', 55, 'Apply 8 Bleed to a random enemy.', { bleedRandom: 8 }),
  P('clarity', 'Clarity Incense', '☁', '#7a93b8', 45, 'Draw 3 cards.', { draw: 3 }),
  P('giant-strength', "Giant's Strength", '♛', '#7a4a2b', 65, 'Gain 3 Strength.', { str: 3 }),
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// Events: each choice is {label, detail, fx} with fx keys the engine
// applies: gold, heal, hurt, maxHp, upgradeRandom, removeRandom,
// relicRandom, cardRare, potionRandom, nothing.
export const EVENTS = [
  { id: 'shrine', name: 'Roadside Shrine', motif: 'torii',
    text: 'A stone shrine under a pine. Someone left a coin and a prayer, in that order.',
    choices: [
      { label: 'Leave 30 gold', detail: 'Heal 16 HP.', fx: { gold: -30, heal: 16 } },
      { label: 'Take the coin', detail: 'Gain 45 gold. The pine disapproves.', fx: { gold: 45, hurt: 4 } },
      { label: 'Pray', detail: 'Upgrade a random card.', fx: { upgradeRandom: 1 } },
    ] },
  { id: 'ferryman', name: 'The Ferryman', motif: 'river',
    text: 'His boat has no bottom. He rows anyway, and the river lets him.',
    choices: [
      { label: 'Pay the fare (40g)', detail: 'Gain a random relic.', fx: { gold: -40, relicRandom: 1 } },
      { label: 'Swim', detail: 'Lose 8 HP, gain 20 gold from the riverbed.', fx: { hurt: 8, gold: 20 } },
      { label: 'Walk away', detail: 'Nothing happens.', fx: {} },
    ] },
  { id: 'teahouse', name: 'Abandoned Teahouse', motif: 'teahouse',
    text: 'Steam still rises from a pot no one is tending. Two cups are poured.',
    choices: [
      { label: 'Drink', detail: 'Heal 12 HP.', fx: { heal: 12 } },
      { label: 'Search the back room', detail: 'Gain a random potion and 25 gold.', fx: { potionRandom: 1, gold: 25 } },
      { label: 'Sit and think', detail: 'Remove a random card from your deck.', fx: { removeRandom: 1 } },
    ] },
  { id: 'swordsmith', name: 'The Blind Swordsmith', motif: 'slash',
    text: 'He hears your blade before you draw it. "Dull," he says. "Sit."',
    choices: [
      { label: 'Let him work (50g)', detail: 'Upgrade 2 random cards.', fx: { gold: -50, upgradeRandom: 2 } },
      { label: 'Trade stories', detail: 'Gain a rare card.', fx: { cardRare: 1 } },
      { label: 'Decline politely', detail: 'Heal 6 HP.', fx: { heal: 6 } },
    ] },
  { id: 'foxwedding', name: 'Fox Wedding Procession', motif: 'foxfire',
    text: 'Lanterns move through the rain where no road should be. The bride looks at you.',
    choices: [
      { label: 'Bow deeply', detail: 'Gain a random relic.', fx: { relicRandom: 1 } },
      { label: 'Follow the lanterns', detail: 'Gain 60 gold, lose 10 HP.', fx: { gold: 60, hurt: 10 } },
      { label: 'Hide in the reeds', detail: 'Nothing happens.', fx: {} },
    ] },
  { id: 'hot-spring', name: 'Hidden Hot Spring', motif: 'mist',
    text: 'Monkey tracks in the snow, steam in the pines, silence everywhere else.',
    choices: [
      { label: 'Soak', detail: 'Heal 22 HP.', fx: { heal: 22 } },
      { label: 'Train in the steam', detail: '+6 Max HP.', fx: { maxHp: 6, heal: 6 } },
    ] },
  { id: 'gambler', name: 'The Dice Gambler', motif: 'drum',
    text: 'A tanuki with three dice and a grin like a landslide.',
    choices: [
      { label: 'Bet 50 gold', detail: 'Win 110 or lose the stake (coin flip).', fx: { gamble: 50 } },
      { label: 'Buy a round (15g)', detail: 'Gain a random potion.', fx: { gold: -15, potionRandom: 1 } },
      { label: 'Keep walking', detail: 'Nothing happens.', fx: {} },
    ] },
  { id: 'graveyard', name: 'Sword Graveyard', motif: 'mountain',
    text: 'A thousand blades planted point-down. One of them is humming.',
    choices: [
      { label: 'Pull the humming blade', detail: 'Gain a rare card, lose 8 HP.', fx: { cardRare: 1, hurt: 8 } },
      { label: 'Leave an offering (25g)', detail: 'Upgrade a random card.', fx: { gold: -25, upgradeRandom: 1 } },
      { label: 'Bow and leave', detail: 'Heal 5 HP.', fx: { heal: 5 } },
    ] },
];
