// shots.js — deterministic screenshot staging (?shot=1..4&seed=7).
// Each shot drives the REAL engine into a representative mid-run state:
// cover combat, the branching map, a card reward, and the boss phase 2.
import { newRun, cardInstance } from './game-state.js';
import { startCombat, makeEnemy } from './combat-engine.js';
import { combatReward } from './rewards.js';
import { availableNodes } from './map-gen.js';

function dressedRun(seed, floor, hp, gold, relics, deckIds) {
  const state = newRun(seed, 0);
  state.floor = floor;
  state.hp = hp;
  state.gold = gold;
  state.relics = relics.slice();
  state.deck = deckIds.map(([id, up]) => cardInstance(id, !!up));
  state.potions = ['healpot', 'energypot', 'firepot'];
  return state;
}

function setHand(state, handIds) {
  const c = state.combat;
  c.hand = handIds.map(([id, up]) => cardInstance(id, !!up));
  const rest = state.deck.slice();
  c.discardPile = rest.slice(0, 4);
  c.exhaustPile = rest.slice(4, 5);
  c.drawPile = rest.slice(5);
}

const MID_DECK = [['shear', 1], ['shear'], ['shear'], ['guard', 1], ['guard'], ['guard'],
  ['trowel'], ['sap', 1], ['hedgetrim'], ['glasswall'], ['thornmail'], ['spray'],
  ['fertilizer'], ['acidrain'], ['mist'], ['seedbomb'], ['overwind']];
const LATE_DECK = MID_DECK.concat([['ironbloom', 1], ['aegisdome', 1], ['wrathofroots'],
  ['thorncrown'], ['sunlance', 1], ['secondbloom']]);

export function stageShot(n, seed) {
  if (n === 2) {
    const state = dressedRun(seed, 4, 71, 187,
      ['brassheart', 'sunlens', 'mossboots', 'thornring'], MID_DECK);
    // Walk a plausible path down three floors so the trail is lit.
    let avail = availableNodes(state.map, null);
    for (let step = 0; step < 3 && avail.length; step++) {
      const node = avail.find(n => n.next.length >= 2) || avail[Math.min(1, avail.length - 1)];
      node.visited = true;
      state.currentNodeId = node.id;
      state.floor = node.row + 2;
      avail = availableNodes(state.map, node.id);
    }
    return { state, ui: { screen: 'map' } };
  }
  if (n === 3) {
    const state = dressedRun(seed, 5, 66, 214,
      ['brassheart', 'sunlens', 'mossboots', 'thornring', 'venomstill'], MID_DECK);
    startCombat(state, 'elite');
    const c = state.combat;
    c.enemies = [makeEnemy(state, 'queenwasp', 5)];
    c.enemies[0].hp = 0; c.enemies[0].dead = true;
    c.over = true; c.won = true;
    setHand(state, [['guard'], ['shear']]);
    c.energy = 1; c.chain = 3;
    state.reward = combatReward(state, 'elite');
    state.reward.choices = [cardInstance('ironbloom'), cardInstance('glasswall', true),
      cardInstance('wrathofroots')];
    state.log.push('QUEEN OF THE HIVE-ENGINE shatters into gears and petals.');
    return { state, ui: { screen: 'reward' } };
  }
  if (n === 4) {
    const state = dressedRun(seed, 8, 47, 96,
      ['brassheart', 'sunlens', 'thornring', 'venomstill', 'whetstone', 'glassrose'], LATE_DECK);
    startCombat(state, 'boss');
    const c = state.combat;
    const boss = c.enemies[0];
    boss.hp = Math.round(boss.maxHp * 0.38);
    boss.phase = 2;
    boss.moveIdx = 2; // 22-damage slam intent
    boss.poison = 6; boss.vuln = 2;
    setHand(state, [['ironbloom', 1], ['aegisdome', 1], ['sunlance', 1], ['sap', 1], ['stoke']]);
    c.energy = 3; c.block = 14; c.str = 3; c.thorns = 5; c.regen = 2;
    c.chain = 5; c.lastType = 'attack'; c.turn = 7;
    c.fx = [
      { target: boss, text: '-27', kind: 'hit' },
      { target: boss, text: '-6 ☠', kind: 'poison' },
      { target: 'hero', text: '✿ FULL BLOOM', kind: 'bloom' },
    ];
    state.hp = 47;
    state.log = ['Floor 8: THE THORN ENGINE bars the dome.',
      'THE THORN ENGINE splits its furnace heart — PHASE TWO!',
      'You play Sunlance+ (Chain ×5).', '✿ FULL BLOOM! +1 Energy, draw 1.'];
    return { state, ui: { screen: 'combat' } };
  }
  // Shot 1 — the cover: mid-combat, chain hot, damage numbers flying.
  const state = dressedRun(seed, 4, 64, 187,
    ['brassheart', 'sunlens', 'mossboots', 'thornring'], MID_DECK);
  startCombat(state, 'battle');
  const c = state.combat;
  c.enemies = [makeEnemy(state, 'mantis', 4), makeEnemy(state, 'hornet', 4)];
  c.enemies[0].hp = Math.round(c.enemies[0].maxHp * 0.62);
  c.enemies[0].poison = 4; c.enemies[0].vuln = 1; c.enemies[0].moveIdx = 0;
  c.enemies[1].hp = Math.round(c.enemies[1].maxHp * 0.8);
  c.enemies[1].moveIdx = 1;
  setHand(state, [['hedgetrim'], ['glasswall'], ['sap', 1], ['thornmail'], ['stoke'], ['seedbomb']]);
  c.energy = 2; c.block = 9; c.str = 2; c.thorns = 3;
  c.chain = 4; c.lastType = 'skill'; c.turn = 3;
  c.fx = [
    { target: c.enemies[0], text: '-18', kind: 'hit' },
    { target: c.enemies[0], text: '-4 ☠', kind: 'poison' },
    { target: 'hero', text: 'BLOCKED', kind: 'block' },
  ];
  state.log = ['Floor 4: Shear Mantis + Furnace Hornet bar the path.',
    'You play Sap Dart+ — Poison 5.', 'You play Thornmail (Chain ×3).',
    'You play Hedge Trimmer (Chain ×4).', 'Poison bites the Shear Mantis for 4.'];
  return { state, ui: { screen: 'combat' } };
}
