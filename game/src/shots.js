// shots.js — deterministic screenshot staging (?shot=1..4&seed=7). Each shot
// builds a real run through the same engine functions players use, then
// poses it: mid-combat cover, branching map, card reward, boss fight.
import { makeCard } from './cards.js';
import { startCombat, spawnEnemy } from './combat.js';
import { createRun, addCardToDeck, addRelic } from './state.js';

function baseUi(screen) {
  return { screen, seed: 7, selected: null, selectedPotion: null, reward: null,
    shop: null, event: null, eventOutcome: null, message: '', deckOpen: false, peekFrom: null };
}

function dressRun(run, { hp, gold, relics, potions }) {
  run.hp = hp; run.gold = gold;
  for (const r of relics) addRelic(run, r);
  run.potions = potions.slice();
  return run;
}

function coverCombat(seed) {
  const run = createRun(seed);
  run.floor = 2;
  dressRun(run, { hp: 54, gold: 137, relics: ['ironPot', 'briarCirclet', 'luckyAcorn'],
    potions: ['emberTonic', 'barkBrew'] });
  for (const id of ['thornwhip', 'spray', 'trellis', 'venom']) addCardToDeck(run, id);
  startCombat(run, 'battle');
  const c = run.combat;
  const wasp = spawnEnemy(run, 'wasp', 2);
  const beetle = spawnEnemy(run, 'beetle', 2);
  wasp.hp = 19; wasp.maxHp = 27; wasp.moveIdx = 1;           // intent: attack 9
  wasp.status.poison = 4; wasp.status.vulnerable = 2;
  beetle.hp = 31; beetle.maxHp = 38; beetle.block = 6; beetle.moveIdx = 0; // intent: attack 10
  beetle.status.weak = 1;
  c.enemies = [wasp, beetle];
  c.turn = 3; c.energy = 3; c.pBlock = 8;
  c.pStatus.thorns = 3; c.pStatus.strength = 1;
  c.hand = [makeCard('thornwhip'), makeCard('fertilizer'), makeCard('trellis', true),
    makeCard('rake'), makeCard('sundial')];
  c.drawPile = Array.from({ length: 6 }, () => makeCard('shear'));
  c.discard = Array.from({ length: 4 }, () => makeCard('pane'));
  c.exhaust = [makeCard('graft')];
  c.log = ['⚔ Wasp Automaton and Pruning Beetle appeared!', '▶ You play Pesticide Spray.',
    '☠ Poison corrodes Wasp Automaton for 5.', 'Wasp Automaton hits you for 4 (8 blocked).',
    '🌵 Thorns hits Wasp Automaton for 3.', '— Turn 3: your move. —'];
  c.floaters = [{ id: 901, side: 'enemy', idx: 0, text: '-7', cls: 'dmg' },
    { id: 902, side: 'player', idx: 0, text: '+8 🛡', cls: 'block' }];
  return { run, ui: baseUi('combat') };
}

function mapShot(seed) {
  const run = createRun(seed);
  // Walk a real path to floor 3 so visited/current/available all show,
  // preferring a fork so two live choices glow in the shot.
  const byId = (id) => run.map.flat().find((n) => n.id === id);
  let bestPath = null;
  for (const start of run.map[0]) {
    for (const midId of start.next) {
      for (const endId of byId(midId).next) {
        const path = [start, byId(midId), byId(endId)];
        if (!bestPath || path[2].next.length > bestPath[2].next.length) bestPath = path;
      }
    }
  }
  for (const n of bestPath) n.visited = true;
  const node = bestPath[2];
  run.currentNodeId = node.id;
  run.floor = node.floor;
  dressRun(run, { hp: 58, gold: 164, relics: ['ironPot', 'glassSlipper', 'vampireRose'],
    potions: ['sunDew', null] });
  for (const [id, up] of [['thornwhip', 0], ['spray', 0], ['trellis', 1], ['venom', 0],
    ['chainsaw', 0], ['photosynth', 0], ['hedge', 0]]) addCardToDeck(run, id, !!up);
  return { run, ui: baseUi('map') };
}

function rewardShot(seed) {
  const { run, ui } = coverCombat(seed);
  for (const e of run.combat.enemies) { e.hp = 0; e.block = 0; }
  run.combat.result = 'won';
  run.combat.hand = [makeCard('shear'), makeCard('pane')];
  run.combat.log.push('✿ The glasshouse breathes again. Victory!');
  ui.screen = 'reward';
  ui.reward = { gold: 34, healed: 0, relic: 'solarCell', potion: 'sunDew',
    cards: ['apex', 'chainsaw', 'verdant'], kind: 'elite' };
  return { run, ui };
}

function bossShot(seed) {
  const run = createRun(seed);
  run.floor = 8;
  dressRun(run, { hp: 41, gold: 212,
    relics: ['solarCell', 'briarCirclet', 'glassSlipper', 'mossCloak', 'vampireRose'],
    potions: ['acidFlask', 'springWater'] });
  run.maxHp = 84;
  for (const [id, up] of [['glassstorm', 1], ['thorncrown', 1], ['cultivate', 1],
    ['barrier', 1], ['apex', 0], ['venom', 1], ['chainsaw', 0], ['greenhouse', 0]])
    addCardToDeck(run, id, !!up);
  startCombat(run, 'boss');
  const c = run.combat;
  const boss = c.enemies[0];
  boss.hp = 96; boss.moveIdx = 5;                             // intent: attack 19+
  boss.status.poison = 6; boss.status.vulnerable = 2; boss.status.strength = 2;
  c.turn = 6; c.energy = 4; c.pBlock = 12;
  c.pStatus.thorns = 5; c.pStatus.strength = 3; c.pStatus.regen = 2;
  c.hand = [makeCard('glassstorm', true), makeCard('thorncrown', true),
    makeCard('cultivate', true), makeCard('barrier', true), makeCard('venom', true),
    makeCard('sundial')];
  c.drawPile = Array.from({ length: 8 }, () => makeCard('shear'));
  c.discard = Array.from({ length: 5 }, () => makeCard('pane'));
  c.exhaust = [makeCard('apex'), makeCard('overclock')];
  c.log = ['⚙ The Rootbound Engine grinds awake!', '▶ You play Apex Bloom+.',
    '☠ Poison corrodes The Rootbound Engine for 7.', 'The Rootbound Engine hits you for 6 (12 blocked).',
    '🌵 Thorns hits The Rootbound Engine for 5.', '— Turn 6: your move. —'];
  c.floaters = [{ id: 903, side: 'enemy', idx: 0, text: '-18', cls: 'dmg' }];
  return { run, ui: baseUi('combat') };
}

export function stageShot(n, seed = 7) {
  switch (String(n)) {
    case '1': return coverCombat(seed);
    case '2': return mapShot(seed);
    case '3': return rewardShot(seed);
    case '4': return bossShot(seed);
    default: return null;
  }
}
