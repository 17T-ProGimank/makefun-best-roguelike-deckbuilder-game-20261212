// main.js — controller for INKBOUND RONIN: screen state machine, mouse +
// keyboard input, tiny WebAudio ink-stamps, and ?shot=1..4 staging that
// poses real game states for the dossier screenshots.
import {
  newRun, startCombat, playCard, endTurn, usePotion, needsTarget,
  shopStock, pickEvent, applyEventChoice, restHealAmount, treasureReward,
  heal, addCard, gainRelic, nodeById,
} from './engine.js';
import { CARD_BY_ID } from './cards.js';
import * as R from './render.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) document.body.classList.add('shot');

const ui = {
  screen: 'title', seed: params.get('seed') || '7', difficulty: 0,
  run: null, combat: null, stock: null, event: null, eventResult: null,
  treasure: null, selectedCard: null, overlay: null, deckPick: null,
  afterDeckPick: null,
};

// ------------------------------------------------------------- sound
let audio = null;
function blip(freq, dur = 0.09, type = 'triangle', gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch { /* silent print */ }
}
const sfx = {
  card: () => blip(520, 0.08), hit: () => blip(150, 0.14, 'sawtooth', 0.06),
  hurt: () => blip(110, 0.18, 'sawtooth', 0.06), coin: () => blip(880, 0.1),
  win: () => { blip(523, 0.14); setTimeout(() => blip(784, 0.2), 130); },
  turn: () => blip(330, 0.07),
};

// ------------------------------------------------------------- render
function render() {
  const { run } = ui;
  let html = '';
  switch (ui.screen) {
    case 'title': html = R.titleHTML(ui); break;
    case 'map': html = R.mapHTML(run); break;
    case 'combat': html = R.combatHTML(run, ui.combat, ui); break;
    case 'reward': html = R.rewardHTML(run, ui.combat); break;
    case 'shop': html = R.shopHTML(run, ui.stock, ui); break;
    case 'rest': html = R.restHTML(run, restHealAmount(run)); break;
    case 'event': html = R.eventHTML(run, ui.event, ui.eventResult); break;
    case 'treasure': html = R.treasureHTML(run, ui.treasure); break;
    case 'end': html = R.endHTML(run); break;
    default: html = R.titleHTML(ui);
  }
  if (ui.overlay === 'deck') html += R.deckOverlayHTML(run, ui);
  if (ui.overlay === 'help') html += R.helpOverlayHTML();
  app.innerHTML = html;
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  app.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

// ------------------------------------------------------------- flow
function startRun(seed, difficulty) {
  ui.run = newRun(seed, difficulty);
  ui.combat = null; ui.selectedCard = null; ui.overlay = null; ui.deckPick = null;
  ui.screen = 'map';
  render();
}
function enterNode(id) {
  const run = ui.run;
  const node = nodeById(run, id);
  run.pos = id; run.path.push(id); node.visited = true;
  ui.selectedCard = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    ui.combat = startCombat(run, node.type);
    ui.screen = 'combat';
  } else if (node.type === 'shop') {
    ui.stock = shopStock(run); ui.screen = 'shop';
  } else if (node.type === 'rest') {
    ui.screen = 'rest';
  } else if (node.type === 'event') {
    ui.event = pickEvent(run); ui.eventResult = null; ui.screen = 'event';
  } else if (node.type === 'treasure') {
    ui.treasure = treasureReward(run); ui.screen = 'treasure'; sfx.coin();
  }
  render();
}
function afterCombat() {
  const c = ui.combat;
  if (!c.over) return;
  ui.selectedCard = null;
  if (!c.won) { ui.screen = 'end'; }
  else if (c.type === 'boss') { ui.screen = 'end'; sfx.win(); }
  else { ui.screen = 'reward'; sfx.win(); }
}
function toMap() {
  if (ui.run.over) { ui.screen = 'end'; }
  else ui.screen = 'map';
  render();
}

function tryPlayCard(handIdx, targetIdx) {
  const c = ui.combat;
  const card = c.hand[handIdx];
  if (!card) return;
  const def = CARD_BY_ID[card.id];
  const alive = c.enemies.filter((e) => !e.dead);
  if (needsTarget(def) && alive.length > 1 && targetIdx === undefined) {
    ui.selectedCard = ui.selectedCard === handIdx ? null : handIdx;
    render();
    return;
  }
  const r = playCard(c, handIdx, targetIdx ?? c.enemies.findIndex((e) => !e.dead));
  if (r.ok) {
    ui.selectedCard = null;
    sfx.card();
    if (def.fx.dmg) setTimeout(sfx.hit, 60);
    afterCombat();
    render();
    if (!shot) setTimeout(() => { c.floaters = []; if (ui.screen === 'combat') render(); }, 1250);
  }
}

// ------------------------------------------------------------- actions
const actions = {
  start() {
    const seed = document.getElementById('seed-input')?.value.trim() || '7';
    const diff = Number(document.getElementById('diff-select')?.value || 0);
    ui.seed = seed; ui.difficulty = diff;
    startRun(seed, diff);
  },
  daily() {
    const d = new Date();
    const seed = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    ui.seed = seed;
    startRun(seed, ui.difficulty);
  },
  again() { ui.screen = 'title'; ui.overlay = null; render(); },
  help() { ui.overlay = 'help'; render(); },
  deck() { if (ui.run) { ui.overlay = 'deck'; ui.deckPick = null; render(); } },
  'close-overlay'() { ui.overlay = null; ui.deckPick = null; render(); },
  node(id) { enterNode(id); },
  'to-map'() { toMap(); },
  card(i) { tryPlayCard(Number(i)); },
  enemy(i) {
    if (ui.selectedCard !== null) tryPlayCard(ui.selectedCard, Number(i));
  },
  'end-turn'() {
    const c = ui.combat;
    const hpBefore = ui.run.hp;
    endTurn(c);
    sfx.turn();
    if (ui.run.hp < hpBefore) setTimeout(sfx.hurt, 80);
    afterCombat();
    render();
    if (!shot) setTimeout(() => { c.floaters = []; if (ui.screen === 'combat') render(); }, 1250);
  },
  potion(i) {
    const inCombat = ui.screen === 'combat' ? ui.combat : null;
    if (usePotion(ui.run, inCombat, Number(i)).ok) {
      sfx.coin();
      if (inCombat) afterCombat();
      render();
    }
  },
  'reward-card'(i) {
    const pick = ui.combat.reward.cards[Number(i)];
    if (pick) addCard(ui.run, pick.id, pick.up);
    toMap();
  },
  'reward-skip'() { toMap(); },
  'shop-card'(i) {
    const item = ui.stock.cards[Number(i)];
    if (item && ui.run.gold >= item.price) {
      ui.run.gold -= item.price;
      addCard(ui.run, item.id, item.up);
      ui.stock.cards.splice(Number(i), 1);
      sfx.coin(); render();
    }
  },
  'shop-relic'(i) {
    const item = ui.stock.relics[Number(i)];
    if (item && ui.run.gold >= item.price) {
      ui.run.gold -= item.price;
      gainRelic(ui.run, item.id);
      ui.stock.relics.splice(Number(i), 1);
      sfx.coin(); render();
    }
  },
  'shop-potion'(i) {
    const item = ui.stock.potions[Number(i)];
    if (item && ui.run.gold >= item.price && ui.run.potions.length < 3) {
      ui.run.gold -= item.price;
      ui.run.potions.push(item.id);
      ui.stock.potions.splice(Number(i), 1);
      sfx.coin(); render();
    }
  },
  'shop-removal'() {
    if (ui.run.gold >= ui.stock.removalPrice) {
      ui.overlay = 'deck'; ui.deckPick = 'remove';
      ui.afterDeckPick = () => {
        ui.run.gold -= ui.stock.removalPrice;
        ui.stock.removalPrice = Math.round(ui.stock.removalPrice * 1.6);
        ui.screen = 'shop';
      };
      render();
    }
  },
  'rest-heal'() { heal(ui.run, restHealAmount(ui.run)); sfx.coin(); toMap(); },
  'rest-upgrade'() {
    ui.overlay = 'deck'; ui.deckPick = 'upgrade';
    ui.afterDeckPick = () => toMap();
    render();
  },
  'deck-pick'(i) {
    const idx = Number(i);
    if (ui.deckPick === 'upgrade') {
      if (ui.run.deck[idx].up) return;
      ui.run.deck[idx].up = true;
    } else if (ui.deckPick === 'remove') {
      ui.run.deck.splice(idx, 1);
    } else return;
    ui.overlay = null; ui.deckPick = null;
    const next = ui.afterDeckPick; ui.afterDeckPick = null;
    if (next) next();
    render();
  },
  'event-choice'(i) {
    const r = applyEventChoice(ui.run, ui.event, Number(i));
    if (r.ok) {
      ui.eventResult = r.notes;
      if (ui.run.over) { ui.screen = 'end'; }
      render();
    }
  },
};

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el.dataset.arg);
});

addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    if (ui.overlay && !ui.deckPick) actions['close-overlay']();
    else if (ui.selectedCard !== null) { ui.selectedCard = null; render(); }
    return;
  }
  if (ui.overlay || ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT') return;
  const k = ev.key.toLowerCase();
  if (ui.screen === 'combat') {
    if (k === 'e') actions['end-turn']();
    else if (/^[1-9]$/.test(k)) {
      const n = Number(k) - 1;
      if (ui.selectedCard !== null) {
        if (ui.combat.enemies[n] && !ui.combat.enemies[n].dead) tryPlayCard(ui.selectedCard, n);
      } else if (ui.combat.hand[n]) tryPlayCard(n);
    }
  }
  if (k === 'd' && ui.run) actions.deck();
  if (k === 'm' && ui.run && ui.screen !== 'combat') toMap();
});

// ------------------------------------------------- screenshot staging
// ?shot=1..4&seed=7 poses real states (same engine, same renderer) so the
// dossier prints show the actual game mid-decision.
function stageShot(n, seed) {
  startRun(seed, 0);
  const run = ui.run;
  if (n === 2) {
    // Mid-climb: walk four floors, leave the next choices glowing.
    let node = run.map[0][1];
    for (let f = 0; f < 4; f++) {
      run.pos = node.id; run.path.push(node.id); node.visited = true;
      const next = node.links.map((id) => nodeById(run, id));
      node = next[Math.min(1, next.length - 1)];
    }
    run.hp = 54; run.gold = 137;
    run.relics = ['jade-magatama', 'fox-mask'];
    run.potions = ['sake', 'ink-bomb'];
    ui.screen = 'map';
    render();
    return;
  }
  if (n === 3) {
    run.pos = run.map[4][0].id; run.map[4][0].visited = true;
    run.hp = 47; run.gold = 203;
    run.relics = ['jade-magatama', 'whetstone', 'golden-bell'];
    ui.combat = startCombat(run, 'elite');
    ui.combat.over = true; ui.combat.won = true;
    ui.combat.reward = {
      gold: 58,
      cards: [{ id: 'greatwave', up: false }, { id: 'vermilion', up: false }, { id: 'shattermoon', up: false }],
      relic: 'moon-mirror', potion: 'storm-tea',
    };
    ui.screen = 'reward';
    render();
    return;
  }
  if (n === 4) {
    run.pos = 'boss'; nodeById(run, 'boss').visited = true;
    run.hp = 41; run.gold = 264;
    run.relics = ['jade-magatama', 'fox-mask', 'whetstone', 'moon-mirror', 'blood-vial'];
    run.potions = ['sake', 'storm-tea'];
    run.deck = [
      { id: 'inkbound', up: true }, { id: 'greatwave', up: true },
      { id: 'katana', up: true }, { id: 'guard', up: true },
      { id: 'moonlitblade', up: true }, { id: 'aegisumbrella', up: false },
      { id: 'riverstep', up: true }, { id: 'petalflurry', up: true },
      { id: 'secondbloom', up: false }, { id: 'thunderclap', up: true },
      { id: 'mistveil', up: true }, { id: 'vermilion', up: true },
    ].map((c, i) => ({ ...c, uid: 9000 + i }));
    const c = startCombat(run, 'boss');
    const boss = c.enemies[0];
    boss.phase = 2; boss.hp = Math.round(boss.maxHp * 0.38); boss.moveIdx = 1;
    boss.bleed = 6; boss.vuln = 2; boss.str = 3;
    c.hand = [
      { id: 'inkbound', up: true, uid: 9101 }, { id: 'greatwave', up: true, uid: 9102 },
      { id: 'secondbloom', up: false, uid: 9103 }, { id: 'katana', up: true, uid: 9104 },
      { id: 'aegisumbrella', up: false, uid: 9105 },
    ];
    c.energy = 3; c.block = 12; c.str = 3; c.thorns = 4; c.turn = 7;
    c.stance = { flow: 4, stone: 2, storm: 3, last: 'flow' };
    c.floaters = [{ target: boss, text: '-24', kind: 'hit' }, { target: boss, text: 'Bleed -6', kind: 'bleed' }];
    c.log = ['THE PAPER MOON TEARS — phase 2!', 'Played Great Wave+.'];
    ui.combat = c; ui.screen = 'combat';
    render();
    return;
  }
  // shot 1 — cover: mid-combat vs two yokai, stance lit, full hand.
  run.pos = run.map[2][1].id; run.map[2][1].visited = true;
  run.hp = 58; run.gold = 124;
  run.relics = ['jade-magatama', 'fox-mask'];
  run.potions = ['sake', 'ink-bomb'];
  run.deck = [
    'katana', 'katana', 'guard', 'guard', 'needlestab', 'petalflurry',
    'thunderclap', 'mistveil', 'greatwave', 'riverstep', 'inkdart', 'pinebark',
  ].map((id, i) => ({ id, up: id === 'katana' && i === 0, uid: 8000 + i }));
  const c = startCombat(run, 'battle');
  // Force the cover pairing: kappa + tengu, both already wounded.
  const specs = [
    { defId: 'kappa', name: 'Kappa of the Ford', kind: 'kappa', body: '#2e6f5e', accent: '#d9a441', hp: 21, maxHp: 38, bleed: 4, vuln: 1 },
    { defId: 'tengu', name: 'Crow Tengu', kind: 'tengu', body: '#2b3a55', accent: '#c0392b', hp: 33, maxHp: 47, weak: 1 },
  ];
  c.enemies = specs.map((s, i) => ({
    block: 0, str: 0, weak: 0, vuln: 0, bleed: 0, moveIdx: i, phase: 1,
    dead: false, tier: 'normal', flavor: '', ...s,
  }));
  c.hand = [
    { id: 'greatwave', up: false, uid: 8101 }, { id: 'petalflurry', up: false, uid: 8102 },
    { id: 'katana', up: true, uid: 8103 }, { id: 'mistveil', up: false, uid: 8104 },
    { id: 'thunderclap', up: false, uid: 8105 },
  ];
  c.energy = 2; c.block = 9; c.str = 2; c.turn = 3;
  c.stance = { flow: 2, stone: 1, storm: 3, last: 'storm' };
  c.floaters = [
    { target: c.enemies[0], text: '-13', kind: 'hit' },
    { target: c.enemies[1], text: '-9', kind: 'hit' },
    { target: 'player', text: 'Blocked', kind: 'hurt' },
  ];
  c.log = ['Played Thunderclap.', 'Kappa of the Ford bows, bleeding.'];
  ui.combat = c; ui.screen = 'combat';
  render();
}

if (shot) stageShot(Number(shot), ui.seed);
else render();
