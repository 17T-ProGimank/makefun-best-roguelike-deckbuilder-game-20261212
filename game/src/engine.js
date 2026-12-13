// engine.js — pure game logic for INKBOUND RONIN. No DOM, no rendering:
// the browser UI and the Node greedy-bot self-test drive the exact same
// functions, so balance numbers measured headlessly are the shipped game.
import { Rng } from './rng.js';
import { CARDS, CARD_BY_ID, STARTER_DECK, cardFx, cardCost, cardsByRarity } from './cards.js';
import { ENEMIES, ENEMY_BY_ID, BOSS_PHASE2 } from './enemies.js';
import { RELICS, RELIC_BY_ID, POTIONS, POTION_BY_ID, EVENTS } from './relics.js';

export const FLOORS = 8;
export const DIFFICULTIES = [
  { name: 'Pale Ink', desc: 'The road as printed.' },
  { name: 'Deep Ink', desc: 'Yokai +10% HP.' },
  { name: 'Blood Ink', desc: 'Yokai +20% HP, +1 damage.' },
  { name: 'Black Ink', desc: 'Yokai +32% HP, +2 damage, start at 64 HP.' },
];
export const STANCES = {
  flow: { name: 'FLOW', kanji: '流', color: '#2e6f8e', bonus: 'Draw +1 card each turn.' },
  stone: { name: 'STONE', kanji: '岩', color: '#5a6b4a', bonus: '+5 Block and +2 Thorns each turn.' },
  storm: { name: 'STORM', kanji: '嵐', color: '#b83a26', bonus: 'Attacks deal +2 damage.' },
};

let uidCounter = 1;
const inst = (id, up = false) => ({ id, up, uid: uidCounter++ });

export function relicFx(run, key) {
  let v = 0;
  for (const id of run.relics) v += RELIC_BY_ID[id].fx[key] || 0;
  return v;
}
export function hasRelic(run, id) { return run.relics.includes(id); }

// ------------------------------------------------------------------ map
function genMap(rng) {
  const floors = [];
  const guaranteed = ['rest', 'shop', 'event', 'treasure', 'elite'];
  for (let f = 0; f < FLOORS - 1; f++) {
    const count = f === 0 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type = 'battle';
      if (f >= 1) {
        type = rng.weighted([
          ['battle', 46], ['event', 14], ['rest', 12], ['shop', 10],
          ['elite', f >= 2 ? 11 : 0], ['treasure', 7],
        ]);
      }
      nodes.push({ id: `f${f}n${i}`, floor: f, col: i, type, links: [], visited: false });
    }
    floors.push(nodes);
  }
  // Guarantee one of each special room somewhere in floors 2..6.
  const flat = floors.slice(2).flat();
  for (const type of guaranteed) {
    if (!floors.flat().some((n) => n.type === type)) {
      const candidates = flat.filter((n) => n.type === 'battle');
      if (candidates.length) rng.pick(candidates).type = type;
    }
  }
  // A rest is always offered on the floor before the boss.
  floors[FLOORS - 2][0].type = 'rest';
  floors.push([{ id: 'boss', floor: FLOORS - 1, col: 0, type: 'boss', links: [], visited: false }]);
  // Link each node to 1–2 nodes on the next floor (nearest columns first).
  for (let f = 0; f < FLOORS - 1; f++) {
    const cur = floors[f], next = floors[f + 1];
    for (const node of cur) {
      const sorted = next.slice().sort((a, b) =>
        Math.abs(a.col / Math.max(1, next.length - 1) - node.col / Math.max(1, cur.length - 1)) -
        Math.abs(b.col / Math.max(1, next.length - 1) - node.col / Math.max(1, cur.length - 1)));
      node.links = [sorted[0].id];
      if (sorted[1] && rng.chance(0.55)) node.links.push(sorted[1].id);
    }
    // Every next-floor node must be reachable from somewhere.
    for (const n of next) {
      if (!cur.some((c) => c.links.includes(n.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.col - n.col) - Math.abs(b.col - n.col))[0];
        nearest.links.push(n.id);
      }
    }
  }
  return floors;
}

export function nodeById(run, id) {
  for (const floor of run.map) for (const n of floor) if (n.id === id) return n;
  return null;
}
export function availableNodes(run) {
  if (!run.pos) return run.map[0];
  const pos = nodeById(run, run.pos);
  return pos.links.map((id) => nodeById(run, id)).filter(Boolean);
}

// ------------------------------------------------------------------ run
export function newRun(seed, difficulty = 0) {
  const rng = new Rng(seed);
  const maxHp = difficulty >= 3 ? 64 : 72;
  const run = {
    seed: String(seed), difficulty, rng,
    hp: maxHp, maxHp, gold: 90,
    deck: STARTER_DECK.map((id) => inst(id)),
    relics: [], potions: ['sake'],
    map: genMap(rng), pos: null, path: [],
    stats: { kills: 0, turns: 0, cardsPlayed: 0, elites: 0 },
    over: false, won: false,
  };
  return run;
}

export function heal(run, amt) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amt);
  return run.hp - before;
}
export function addCard(run, id, up = false) { run.deck.push(inst(id, up)); }
export function gainRelic(run, id) {
  if (hasRelic(run, id)) { run.gold += 40; return false; }
  run.relics.push(id);
  const fx = RELIC_BY_ID[id].fx;
  if (fx.maxHp) { run.maxHp += fx.maxHp; heal(run, fx.maxHp); }
  return true;
}
function randomUnownedRelic(run) {
  const pool = RELICS.filter((r) => !hasRelic(run, r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}
function upgradeRandomCards(run, n) {
  const pool = run.deck.filter((c) => !c.up);
  const done = [];
  for (let i = 0; i < n && pool.length; i++) {
    const c = pool.splice(run.rng.int(0, pool.length - 1), 1)[0];
    c.up = true; done.push(c);
  }
  return done;
}

// -------------------------------------------------------------- combat
const POOLS = [
  ['kappa', 'tanuki', 'hitodama', 'kasa', 'oni-imp', 'kamaitachi'],
  ['rokuro', 'nekomata', 'tengu', 'jorogumo', 'yuki', 'kitsune', 'hannya'],
  ['baku', 'nurikabe', 'gashadokuro', 'umibozu', 'tsuchigumo', 'wanyudo', 'tengu', 'kitsune'],
];
function encounterIds(run, type) {
  const rng = run.rng;
  const floor = nodeById(run, run.pos)?.floor ?? 0;
  if (type === 'boss') return ['papermoon'];
  if (type === 'elite') return [rng.pick(['daidarabotchi', 'shuten'])];
  const pool = POOLS[floor <= 1 ? 0 : floor <= 4 ? 1 : 2];
  if (floor === 0) return [rng.pick(pool)];
  const roll = rng.next();
  if (roll < 0.42) return [rng.pick(pool)];
  if (roll < 0.9) return [rng.pick(pool), rng.pick(pool)];
  return [rng.pick(pool), rng.pick(POOLS[0]), rng.pick(POOLS[0])];
}

function makeEnemy(run, defId, floor) {
  const def = ENEMY_BY_ID[defId];
  const hpScale = (1 + floor * 0.055) *
    (1 + [0, 0.10, 0.20, 0.32][run.difficulty]) * (1 + relicFx(run, 'enemyHp'));
  const hp = Math.round(def.hp * hpScale);
  return {
    defId, name: def.name, kind: def.kind, body: def.body, accent: def.accent,
    tier: def.tier, flavor: def.flavor,
    hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, bleed: 0,
    moveIdx: 0, phase: 1, dead: false,
  };
}

export function startCombat(run, type) {
  const floor = nodeById(run, run.pos)?.floor ?? 0;
  const c = {
    run, type, floor,
    enemies: encounterIds(run, type).map((id) => makeEnemy(run, id, floor)),
    drawPile: run.rng.shuffle(run.deck.map((card) => ({ ...card }))),
    hand: [], discard: [], exhaust: [], inPlay: [],
    energy: 3, maxEnergy: 3, block: 0, str: 0, thorns: 0, regen: 0,
    weak: 0, vuln: 0,
    powers: { energyPerTurn: relicFx(run, 'energyPerTurn'), drawPerTurn: 0, atkBonus: 0 },
    stance: { flow: 0, stone: 0, storm: 0, last: null },
    turn: 0, log: [], floaters: [], over: false, won: false,
    firstAtkUsed: false, reward: null,
  };
  c.block += relicFx(run, 'startBlock');
  c.str += relicFx(run, 'startStr');
  c.thorns += relicFx(run, 'startThorns');
  c.stance.flow += relicFx(run, 'startFlow');
  c.stance.stone += relicFx(run, 'startStone');
  c.stance.storm += relicFx(run, 'startStorm');
  beginPlayerTurn(c, true);
  return c;
}

export function activeStance(c) {
  const s = c.stance;
  const max = Math.max(s.flow, s.stone, s.storm);
  if (max < 2) return null;
  if (s.last && s[s.last] === max) return s.last;
  return ['flow', 'stone', 'storm'].find((k) => s[k] === max);
}

function drawCards(c, n) {
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = c.run.rng.shuffle(c.discard);
      c.discard = [];
    }
    if (c.hand.length >= 10) { c.discard.push(c.drawPile.pop()); }
    else c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(c, first = false) {
  c.turn++;
  c.run.stats.turns++;
  c.block = first ? c.block : 0;
  if (c.regen) heal(c.run, c.regen);
  const stance = activeStance(c);
  if (!first && stance === 'stone') c.block += 5;
  c.maxEnergy = 3 + c.powers.energyPerTurn;
  c.energy = c.maxEnergy + (first ? relicFx(c.run, 'firstEnergy') : 0);
  let draw = 5 + c.powers.drawPerTurn + (stance === 'flow' && !first ? 1 : 0);
  if (first) draw += relicFx(c.run, 'firstDraw');
  drawCards(c, draw);
  c.log.push(`— Turn ${c.turn} —`);
}

export function enemyMove(c, e) {
  const moves = e.defId === 'papermoon' && e.phase === 2 ? BOSS_PHASE2 : ENEMY_BY_ID[e.defId].moves;
  return moves[e.moveIdx % moves.length];
}
// Exact damage one hit of the enemy's intent will deal to the ronin.
export function intentDamage(c, e) {
  const move = enemyMove(c, e);
  if (move.k !== 'hit' && move.k !== 'drain') return null;
  let dmg = move.amt + e.str + [0, 0, 1, 2][c.run.difficulty];
  if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return { per: Math.max(0, dmg), hits: move.hits || 1 };
}
export function intentText(c, e) {
  const move = enemyMove(c, e);
  const dmg = intentDamage(c, e);
  switch (move.k) {
    case 'hit': return `⚔ ${dmg.per}${dmg.hits > 1 ? '×' + dmg.hits : ''}`;
    case 'drain': return `⚔ ${dmg.per} · heal ${move.heal}`;
    case 'guard': return `⛨ Block ${move.block}`;
    case 'buff': return `▲ +${move.str} Str`;
    case 'hex': return `✦ Hex`;
    case 'summon': return `☾ Summons`;
    default: return '?';
  }
}

function damageEnemy(c, e, raw, source) {
  if (e.dead) return 0;
  let dmg = Math.max(0, raw);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg;
  c.floaters.push({ target: e, text: dmg > 0 ? `-${dmg}` : 'Blocked', kind: source || 'hit' });
  if (e.hp <= 0) killEnemy(c, e);
  else if (e.defId === 'papermoon' && e.phase === 1 && e.hp <= e.maxHp / 2) {
    e.phase = 2; e.moveIdx = 0; e.str += 2; e.block += 15;
    c.log.push('THE PAPER MOON TEARS — phase 2!');
    c.floaters.push({ target: e, text: 'PHASE 2', kind: 'phase' });
  }
  return dmg;
}
function killEnemy(c, e) {
  e.hp = 0; e.dead = true;
  c.run.stats.kills++;
  c.log.push(`${e.name} dissolves into ink.`);
  c.floaters.push({ target: e, text: 'SLAIN', kind: 'kill' });
  if (c.enemies.every((x) => x.dead)) winCombat(c);
}
function damagePlayer(c, raw) {
  let dmg = Math.max(0, raw);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; dmg -= blocked;
  c.run.hp -= dmg;
  c.floaters.push({ target: 'player', text: dmg > 0 ? `-${dmg}` : 'Blocked', kind: 'hurt' });
  if (c.run.hp <= 0) {
    c.run.hp = 0; c.over = true; c.won = false;
    c.run.over = true; c.run.won = false;
    c.log.push('The ronin falls. The print ends.');
  }
  return dmg;
}

function cardChoices(run, tier) {
  const weights = tier === 'elite' ? [['common', 30], ['uncommon', 45], ['rare', 25]]
    : tier === 'boss' ? [['uncommon', 40], ['rare', 60]]
    : [['common', 58], ['uncommon', 32], ['rare', 10]];
  const picks = [];
  let guard = 0;
  while (picks.length < 3 && guard++ < 60) {
    const rarity = run.rng.weighted(weights);
    const card = run.rng.pick(cardsByRarity(rarity));
    if (!picks.some((p) => p.id === card.id)) picks.push({ id: card.id, up: false });
  }
  return picks;
}

function winCombat(c) {
  if (c.over) return;
  c.over = true; c.won = true;
  const run = c.run;
  let gold = c.type === 'elite' ? run.rng.int(45, 65)
    : c.type === 'boss' ? 150 : run.rng.int(18, 32);
  gold = Math.round(gold * (1 + relicFx(run, 'goldBonus')));
  run.gold += gold;
  const healAmt = relicFx(run, 'healAfter');
  if (healAmt) heal(run, healAmt);
  if (c.type === 'elite') run.stats.elites++;
  c.reward = {
    gold,
    cards: c.type === 'boss' ? [] : cardChoices(run, c.type),
    relic: c.type === 'elite' ? randomUnownedRelic(run) : null,
    potion: run.rng.chance(0.35) && run.potions.length < 3 ? run.rng.pick(POTIONS).id : null,
  };
  if (c.reward.relic) gainRelic(run, c.reward.relic);
  if (c.reward.potion) run.potions.push(c.reward.potion);
  if (c.type === 'boss') { run.over = true; run.won = true; }
  c.log.push(`Victory. +${gold} gold.`);
}

export function needsTarget(def) {
  const fx = def.fx;
  return !fx.aoe && (fx.dmg || fx.bleed || fx.weak || fx.vuln);
}

export function playCard(c, handIdx, targetIdx = 0) {
  if (c.over) return { ok: false, why: 'combat over' };
  const card = c.hand[handIdx];
  if (!card) return { ok: false, why: 'no card' };
  const def = CARD_BY_ID[card.id];
  const cost = cardCost(def, card.up);
  if (cost > c.energy) return { ok: false, why: 'energy' };
  const fx = cardFx(def, card.up);
  const alive = c.enemies.filter((e) => !e.dead);
  let target = c.enemies[targetIdx];
  if (needsTarget(def) && (!target || target.dead)) target = alive[0];
  c.energy -= cost;
  c.hand.splice(handIdx, 1);
  c.run.stats.cardsPlayed++;
  c.stance[def.stance] = Math.min(6, c.stance[def.stance] + 1 + (fx.stancePips || 0));
  c.stance.last = def.stance;
  const targets = fx.aoe ? alive : (target ? [target] : []);
  const stance = activeStance(c);
  if (fx.dmg) {
    for (const t of targets) {
      for (let h = 0; h < (fx.hits || 1) && !t.dead && !c.over; h++) {
        let dmg = fx.dmg + c.str + c.powers.atkBonus + (stance === 'storm' ? 2 : 0);
        if (!c.firstAtkUsed && hasRelic(c.run, 'moon-mirror')) dmg += 6;
        if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (t.vuln > 0) dmg = Math.floor(dmg * 1.5);
        damageEnemy(c, t, dmg, 'hit');
      }
    }
    c.firstAtkUsed = true;
  }
  for (const t of targets) {
    if (t.dead) continue;
    if (fx.bleed) t.bleed += fx.bleed + relicFx(c.run, 'bleedBonus');
    if (fx.weak) t.weak += fx.weak;
    if (fx.vuln) t.vuln += fx.vuln;
  }
  if (fx.block) c.block += fx.block;
  if (fx.str) c.str += fx.str;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.regen) c.regen += fx.regen;
  if (fx.heal) heal(c.run, fx.heal);
  if (fx.energy) c.energy += fx.energy;
  if (fx.energyPerTurn) c.powers.energyPerTurn += fx.energyPerTurn;
  if (fx.drawPerTurn) c.powers.drawPerTurn += fx.drawPerTurn;
  if (fx.atkBonus) c.powers.atkBonus += fx.atkBonus;
  if (fx.draw) drawCards(c, fx.draw);
  if (def.type === 'power') c.inPlay.push(card);
  else if (fx.exhaust) c.exhaust.push(card);
  else c.discard.push(card);
  c.log.push(`Played ${def.name}${card.up ? '+' : ''}.`);
  return { ok: true };
}

export function endTurn(c) {
  if (c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  for (const e of c.enemies) {
    if (c.over) break;
    if (e.dead) continue;
    if (e.bleed > 0) {
      const amt = e.bleed;
      e.bleed -= 1;
      e.hp -= amt;
      c.floaters.push({ target: e, text: `Bleed -${amt}`, kind: 'bleed' });
      if (e.hp <= 0) { killEnemy(c, e); continue; }
      if (e.defId === 'papermoon' && e.phase === 1 && e.hp <= e.maxHp / 2) {
        e.phase = 2; e.moveIdx = 0; e.str += 2; e.block += 15;
        c.log.push('THE PAPER MOON TEARS — phase 2!');
      }
    }
    const move = enemyMove(c, e);
    e.moveIdx++;
    const dmg = intentDamage(c, { ...e, moveIdx: e.moveIdx - 1 });
    if (move.k === 'hit' || move.k === 'drain') {
      for (let h = 0; h < (move.hits || 1) && !c.over; h++) {
        damagePlayer(c, dmg.per);
        const thorns = c.thorns + (activeStance(c) === 'stone' ? 2 : 0);
        if (thorns > 0 && !e.dead) damageEnemy(c, e, thorns, 'thorns');
      }
      if (move.k === 'drain' && !e.dead) e.hp = Math.min(e.maxHp, e.hp + move.heal);
    } else if (move.k === 'guard') e.block += move.block;
    else if (move.k === 'buff') e.str += move.str;
    else if (move.k === 'hex') {
      if (move.weak) c.weak += move.weak;
      if (move.vuln) c.vuln += move.vuln;
    } else if (move.k === 'summon' && c.enemies.filter((x) => !x.dead).length < 3) {
      c.enemies.push(makeEnemy(c.run, move.id, c.floor));
      c.log.push(`${e.name} summons a wisp!`);
    }
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
  }
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  if (!c.over) beginPlayerTurn(c);
}

export function usePotion(run, c, idx) {
  const id = run.potions[idx];
  if (!id || (c && c.over)) return { ok: false };
  const fx = POTION_BY_ID[id].fx;
  run.potions.splice(idx, 1);
  if (fx.heal) heal(run, fx.heal);
  if (c) {
    if (fx.energy) c.energy += fx.energy;
    if (fx.block) c.block += fx.block;
    if (fx.str) c.str += fx.str;
    if (fx.draw) drawCards(c, fx.draw);
    if (fx.dmgAll) for (const e of c.enemies.filter((x) => !x.dead)) damageEnemy(c, e, fx.dmgAll, 'hit');
    if (fx.bleedRandom) {
      const alive = c.enemies.filter((x) => !x.dead);
      if (alive.length) run.rng.pick(alive).bleed += fx.bleedRandom;
    }
    c.log.push(`Drank ${POTION_BY_ID[id].name}.`);
  }
  return { ok: true };
}

// ------------------------------------------------- rooms: shop/event/etc
export function shopStock(run) {
  const discount = 1 - relicFx(run, 'shopDiscount');
  const price = (base) => Math.max(1, Math.round(base * discount));
  const cardPrice = { common: 55, uncommon: 85, rare: 150 };
  const cards = cardChoices(run, 'elite').map((p) => ({
    ...p, price: price(cardPrice[CARD_BY_ID[p.id].rarity]),
  }));
  const relicPool = RELICS.filter((r) => !hasRelic(run, r.id));
  const relics = run.rng.shuffle(relicPool).slice(0, 2)
    .map((r) => ({ id: r.id, price: price(r.price) }));
  const potions = run.rng.shuffle(POTIONS).slice(0, 2)
    .map((p) => ({ id: p.id, price: price(p.price) }));
  return { cards, relics, potions, removalPrice: price(75) };
}

export function pickEvent(run) { return run.rng.pick(EVENTS); }

export function applyEventChoice(run, event, choiceIdx) {
  const choice = event.choices[choiceIdx];
  const fx = choice.fx;
  const notes = [];
  if (fx.gold) {
    if (fx.gold < 0 && run.gold < -fx.gold) return { ok: false, why: 'gold', notes };
    run.gold += fx.gold; notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`);
  }
  if (fx.gamble) {
    if (run.gold < fx.gamble) return { ok: false, why: 'gold', notes };
    if (run.rng.chance(0.5)) { run.gold += fx.gamble + 10; notes.push(`Won! +${fx.gamble + 10} gold`); }
    else { run.gold -= fx.gamble; notes.push(`Lost ${fx.gamble} gold`); }
  }
  if (fx.heal) notes.push(`Healed ${heal(run, fx.heal)} HP`);
  if (fx.hurt) {
    run.hp -= fx.hurt; notes.push(`-${fx.hurt} HP`);
    if (run.hp <= 0) { run.hp = 0; run.over = true; run.won = false; }
  }
  if (fx.maxHp) { run.maxHp += fx.maxHp; notes.push(`+${fx.maxHp} Max HP`); }
  if (fx.upgradeRandom) {
    const done = upgradeRandomCards(run, fx.upgradeRandom);
    notes.push(done.length ? `Upgraded ${done.map((c) => CARD_BY_ID[c.id].name).join(', ')}` : 'Nothing to upgrade');
  }
  if (fx.removeRandom && run.deck.length > 5) {
    const [gone] = run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
    notes.push(`Forgot ${CARD_BY_ID[gone.id].name}`);
  }
  if (fx.relicRandom) {
    const id = randomUnownedRelic(run);
    if (id) { gainRelic(run, id); notes.push(`Relic: ${RELIC_BY_ID[id].name}`); }
    else { run.gold += 40; notes.push('+40 gold'); }
  }
  if (fx.cardRare) {
    const card = run.rng.pick(cardsByRarity('rare'));
    addCard(run, card.id); notes.push(`Card: ${card.name}`);
  }
  if (fx.potionRandom) {
    if (run.potions.length < 3) {
      const p = run.rng.pick(POTIONS); run.potions.push(p.id);
      notes.push(`Potion: ${p.name}`);
    } else { run.gold += 20; notes.push('+20 gold (pouch full)'); }
  }
  return { ok: true, notes };
}

export function restHealAmount(run) {
  return Math.round(run.maxHp * 0.3 * (1 + relicFx(run, 'restBonus')));
}
export function treasureReward(run) {
  const gold = run.rng.int(40, 70);
  run.gold += gold;
  const relic = randomUnownedRelic(run);
  if (relic) gainRelic(run, relic);
  return { gold, relic };
}

export { CARDS, CARD_BY_ID, ENEMIES, RELICS, POTIONS, EVENTS };
