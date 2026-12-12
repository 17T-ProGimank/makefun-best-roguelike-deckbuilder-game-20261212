// combat.js — the turn engine. Pure logic, no DOM: the renderer reads
// run.combat, input calls playCard/endTurn/usePotion, and the headless
// self-test drives the same functions with a greedy bot.
// Statuses: strength/thorns/regen/plated persist; poison ticks down as it
// deals damage; weak/vulnerable/frail count down each round.
import { CONFIG } from './config.js';
import { cardCost, cardDef, cardFx, cardName } from './cards.js';
import { ENEMY_BY_ID, enemyPoolForFloor, encounterSize } from './enemies.js';
import { hasRelic, heal } from './state.js';
import { POTION_BY_ID } from './rewards.js';

const blankStatus = () => ({ strength: 0, thorns: 0, poison: 0, weak: 0, vulnerable: 0, frail: 0, regen: 0, plated: 0 });
let floaterId = 1;

function log(combat, text) {
  combat.log.push(text);
  if (combat.log.length > 40) combat.log.shift();
}
function float(combat, side, idx, text, cls) {
  combat.floaters.push({ id: floaterId++, side, idx, text, cls });
  if (combat.floaters.length > 14) combat.floaters.shift();
}

export function spawnEnemy(run, defId, floor) {
  const def = ENEMY_BY_ID[defId];
  const scale = 1 + (floor - 1) * CONFIG.floorHpScale;
  const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    defId, name: def.name, kind: def.kind, color: def.color, tier: def.tier,
    hp, maxHp: hp, block: 0, status: blankStatus(),
    pattern: def.moves, moveIdx: run.rng.int(0, def.moves.length - 1),
  };
}

export function startCombat(run, nodeType) {
  const floor = Math.max(1, run.floor);
  const tier = nodeType === 'boss' ? 'boss' : nodeType === 'elite' ? 'elite' : 'normal';
  const pool = enemyPoolForFloor(floor, tier);
  const count = encounterSize(run.rng, floor, nodeType);
  const enemies = [];
  for (let i = 0; i < count; i++) enemies.push(spawnEnemy(run, run.rng.pick(pool), floor));
  const combat = {
    nodeType, enemies, turn: 0, result: null,
    drawPile: run.rng.shuffle(run.deck.slice()),
    hand: [], discard: [], exhaust: [],
    energy: 0, maxEnergy: CONFIG.baseEnergy + (hasRelic(run, 'solarCell') ? 1 : 0),
    pBlock: 0, pStatus: blankStatus(), log: [], floaters: [],
    cardsPlayedThisTurn: 0, lastHit: null,
  };
  run.combat = combat;
  if (hasRelic(run, 'briarCirclet')) combat.pStatus.thorns += 3;
  if (hasRelic(run, 'brassShears')) combat.pStatus.strength += 1;
  log(combat, nodeType === 'boss' ? '⚙ The Rootbound Engine grinds awake!'
    : nodeType === 'elite' ? `♛ ${enemies[0].name} blocks the path!`
    : `⚔ ${enemies.map((e) => e.name).join(' and ')} appeared!`);
  startPlayerTurn(run, true);
  if (hasRelic(run, 'ironPot')) { combat.pBlock += 8; log(combat, '🪴 Iron Pot: +8 Block.'); }
  if (hasRelic(run, 'wateringCan')) { combat.energy += 1; log(combat, '🚿 Watering Can: +1 Energy.'); }
  return combat;
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      log(c, '↻ Discard shuffled into draw pile.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function startPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  run.stats.turnsTaken++;
  c.cardsPlayedThisTurn = 0;
  c.floaters = [];
  // Block resets each turn unless the Moss Cloak keeps half of it.
  c.pBlock = hasRelic(run, 'mossCloak') && !first ? Math.floor(c.pBlock / 2) : 0;
  c.energy = c.maxEnergy;
  const s = c.pStatus;
  if (s.poison > 0) {
    run.hp -= s.poison;
    float(c, 'player', 0, `-${s.poison} ☠`, 'poison');
    log(c, `☠ Poison bites you for ${s.poison}.`);
    s.poison--;
    if (checkDeath(run)) return;
  }
  if (s.regen > 0) {
    const healed = heal(run, s.regen);
    if (healed) { float(c, 'player', 0, `+${healed} 🌱`, 'heal'); log(c, `🌱 Regen heals ${healed}.`); }
    s.regen--;
  }
  if (s.plated > 0) c.pBlock += s.plated;
  drawCards(run, CONFIG.handSize + (hasRelic(run, 'glassSlipper') ? 1 : 0));
  log(c, `— Turn ${c.turn}: your move. —`);
}

function checkDeath(run) {
  if (run.hp <= 0 && run.combat && !run.combat.result) {
    run.hp = 0;
    run.combat.result = 'lost';
    run.over = 'death';
    log(run.combat, '💀 The brass gardener winds down...');
    return true;
  }
  return false;
}
function checkVictory(run) {
  const c = run.combat;
  if (c && !c.result && c.enemies.every((e) => e.hp <= 0)) {
    c.result = 'won';
    log(c, '✿ The glasshouse breathes again. Victory!');
    return true;
  }
  return false;
}

// Attack damage after Strength, Weak and Vulnerable.
export function attackDamage(base, attackerStatus, defenderStatus) {
  let dmg = base + (attackerStatus.strength || 0);
  if (attackerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderStatus.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function damageEnemy(run, enemy, idx, amount, source) {
  const c = run.combat;
  if (enemy.hp <= 0 || amount <= 0) return 0;
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  run.stats.damageDealt += dealt;
  c.lastHit = { side: 'enemy', idx, at: Date.now() };
  float(c, 'enemy', idx, blocked && !dealt ? `🛡 blocked` : `-${dealt}`, 'dmg');
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    log(c, `✿ ${enemy.name} is composted!`);
    if (hasRelic(run, 'vampireRose')) { heal(run, 2); float(c, 'player', 0, '+2 🌹', 'heal'); }
  } else if (source) {
    log(c, `${source} hits ${enemy.name} for ${dealt}${blocked ? ` (${blocked} blocked)` : ''}.`);
  }
  return dealt;
}

function damagePlayer(run, amount, sourceName) {
  const c = run.combat;
  if (amount <= 0) return 0;
  const blocked = Math.min(c.pBlock, amount);
  c.pBlock -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  run.stats.damageTaken += dealt;
  c.lastHit = { side: 'player', idx: 0, at: Date.now() };
  float(c, 'player', 0, blocked && !dealt ? '🛡 blocked' : `-${dealt}`, 'hurt');
  log(c, `${sourceName} hits you for ${dealt}${blocked ? ` (${blocked} blocked)` : ''}.`);
  checkDeath(run);
  return dealt;
}

function gainBlock(run, amount) {
  const c = run.combat;
  const gained = c.pStatus.frail > 0 ? Math.floor(amount * 0.75) : amount;
  c.pBlock += gained;
  float(c, 'player', 0, `+${gained} 🛡`, 'block');
  return gained;
}

// Apply a card/potion fx bundle. targets: enemy indices for enemy/all fx.
function applyFx(run, fx, targetIdx, sourceName) {
  const c = run.combat;
  const living = c.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
  const targets = targetIdx === 'all' ? living
    : targetIdx === null || targetIdx === undefined ? []
    : living.filter(([, i]) => i === targetIdx);
  if (fx.special === 'doublePoison') {
    for (const [e, i] of targets) {
      const before = e.status.poison;
      e.status.poison = before * 2;
      float(c, 'enemy', i, `☠ ${before}→${e.status.poison}`, 'poison');
      log(c, `🍄 ${sourceName}: ${e.name}'s Poison doubles to ${e.status.poison}.`);
    }
  }
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const [e, i] of targets) {
        if (e.hp > 0) damageEnemy(run, e, i, attackDamage(fx.dmg, c.pStatus, e.status), hits > 1 ? null : sourceName);
      }
    }
    if (hits > 1) log(c, `${sourceName} strikes ${hits} times.`);
  }
  for (const [e, i] of targets) {
    if (e.hp <= 0) continue;
    if (fx.poison) { e.status.poison += fx.poison; float(c, 'enemy', i, `+${fx.poison} ☠`, 'poison'); }
    if (fx.weak) { e.status.weak += fx.weak; float(c, 'enemy', i, `🌀 Weak ${fx.weak}`, 'debuff'); }
    if (fx.vuln) { e.status.vulnerable += fx.vuln; float(c, 'enemy', i, `🎯 Vuln ${fx.vuln}`, 'debuff'); }
  }
  if (fx.block) gainBlock(run, fx.block);
  if (fx.thorns) { c.pStatus.thorns += fx.thorns; float(c, 'player', 0, `+${fx.thorns} 🌵`, 'buff'); }
  if (fx.str) { c.pStatus.strength += fx.str; float(c, 'player', 0, `+${fx.str} 💪`, 'buff'); }
  if (fx.plated) { c.pStatus.plated += fx.plated; float(c, 'player', 0, `+${fx.plated} 🛡/turn`, 'buff'); }
  if (fx.regen) { c.pStatus.regen += fx.regen; float(c, 'player', 0, `+${fx.regen} 🌱`, 'heal'); }
  if (fx.heal) { const h = heal(run, fx.heal); if (h) float(c, 'player', 0, `+${h} ❤`, 'heal'); }
  if (fx.energy) { c.energy += fx.energy; float(c, 'player', 0, `+${fx.energy} ⚡`, 'buff'); }
  if (fx.draw) drawCards(run, fx.draw);
}

export function canPlay(run, handIdx) {
  const c = run.combat;
  if (!c || c.result) return false;
  const card = c.hand[handIdx];
  return !!card && cardCost(card) <= c.energy;
}

// Play hand[handIdx]; targetIdx is an enemy index for 'enemy' cards.
export function playCard(run, handIdx, targetIdx = null) {
  const c = run.combat;
  if (!canPlay(run, handIdx)) return { ok: false, reason: 'cannot play' };
  const card = c.hand[handIdx];
  const def = cardDef(card);
  const fx = cardFx(card);
  if (def.target === 'enemy') {
    const t = c.enemies[targetIdx];
    if (!t || t.hp <= 0) return { ok: false, reason: 'needs a target' };
  }
  c.energy -= cardCost(card);
  c.hand.splice(handIdx, 1);
  c.cardsPlayedThisTurn++;
  run.stats.cardsPlayed++;
  log(c, `▶ You play ${cardName(card)}.`);
  applyFx(run, fx, def.target === 'all' ? 'all' : def.target === 'enemy' ? targetIdx : null, cardName(card));
  if (fx.exhaust || def.type === 'power') c.exhaust.push(card);
  else c.discard.push(card);
  checkVictory(run);
  return { ok: true, card };
}

export function usePotion(run, slot, targetIdx = null) {
  const c = run.combat;
  const id = run.potions[slot];
  if (!c || c.result || !id) return { ok: false };
  const potion = POTION_BY_ID[id];
  if (potion.target === 'enemy') {
    const t = c.enemies[targetIdx];
    if (!t || t.hp <= 0) return { ok: false, reason: 'needs a target' };
  }
  run.potions[slot] = null;
  log(c, `🧪 You quaff ${potion.name}.`);
  applyFx(run, potion.fx, potion.target === 'all' ? 'all' : potion.target === 'enemy' ? targetIdx : null, potion.name);
  checkVictory(run);
  return { ok: true };
}

// What an enemy intends to do next, with numbers as they will land.
export function intentOf(run, enemy) {
  const move = enemy.pattern[enemy.moveIdx % enemy.pattern.length];
  const floorScale = 1 + (Math.max(1, run.floor) - 1) * CONFIG.floorDmgScale;
  const scaled = (d) => Math.round(d * floorScale);
  if (move.kind === 'attack' || move.kind === 'sting') {
    const per = attackDamage(scaled(move.dmg), enemy.status, run.combat ? run.combat.pStatus : blankStatus());
    return { ...move, icon: move.kind === 'sting' ? '☠' : '⚔', label: `${per}${move.hits > 1 ? `×${move.hits}` : ''}${move.poison ? ` +${move.poison}☠` : ''}`, perHit: per, scaledDmg: scaled(move.dmg) };
  }
  if (move.kind === 'block') return { ...move, icon: '🛡', label: `${move.amt}` };
  if (move.kind === 'buff') return { ...move, icon: '💪', label: `+${move.str} Str` };
  if (move.kind === 'debuff') return { ...move, icon: '🌀', label: move.weak ? `Weak ${move.weak}` : `Frail ${move.frail}` };
  return { ...move, icon: '?', label: '' };
}

function enemyAct(run, enemy, idx) {
  const c = run.combat;
  const intent = intentOf(run, enemy);
  enemy.moveIdx++;
  if (intent.kind === 'attack' || intent.kind === 'sting') {
    const hits = intent.hits || 1;
    for (let h = 0; h < hits && run.hp > 0; h++) {
      damagePlayer(run, attackDamage(intent.scaledDmg, enemy.status, c.pStatus), enemy.name);
      if (c.pStatus.thorns > 0 && enemy.hp > 0) {
        damageEnemy(run, enemy, idx, c.pStatus.thorns, '🌵 Thorns');
      }
    }
    if (intent.poison && run.hp > 0) {
      c.pStatus.poison += intent.poison;
      float(c, 'player', 0, `+${intent.poison} ☠`, 'poison');
      log(c, `☠ ${enemy.name} poisons you (${intent.poison}).`);
    }
  } else if (intent.kind === 'block') {
    enemy.block += intent.amt;
    float(c, 'enemy', idx, `+${intent.amt} 🛡`, 'block');
    log(c, `🛡 ${enemy.name} braces (+${intent.amt} Block).`);
  } else if (intent.kind === 'buff') {
    enemy.status.strength += intent.str;
    float(c, 'enemy', idx, `+${intent.str} 💪`, 'buff');
    log(c, `💪 ${enemy.name} winds itself tighter (+${intent.str} Strength).`);
  } else if (intent.kind === 'debuff') {
    if (intent.weak) { c.pStatus.weak += intent.weak; float(c, 'player', 0, `🌀 Weak ${intent.weak}`, 'debuff'); }
    if (intent.frail) { c.pStatus.frail += intent.frail; float(c, 'player', 0, `🥀 Frail ${intent.frail}`, 'debuff'); }
    log(c, `🌀 ${enemy.name} fouls your gears.`);
  }
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.result) return { ok: false };
  // Hand is discarded (no retain in this glasshouse).
  c.discard.push(...c.hand);
  c.hand = [];
  log(c, '⏭ You end your turn.');
  // Enemy phase: poison ticks first, then each living pest acts.
  for (let i = 0; i < c.enemies.length; i++) {
    const e = c.enemies[i];
    if (e.hp <= 0) continue;
    e.block = 0;
    if (e.status.plated > 0) e.block += e.status.plated;
    if (e.status.poison > 0) {
      const tick = e.status.poison;
      e.hp -= tick;
      run.stats.damageDealt += tick;
      float(c, 'enemy', i, `-${tick} ☠`, 'poison');
      log(c, `☠ Poison corrodes ${e.name} for ${tick}.`);
      e.status.poison--;
      if (e.hp <= 0) { e.hp = 0; log(c, `✿ ${e.name} dissolves!`); continue; }
    }
    enemyAct(run, e, i);
    if (run.hp <= 0) return { ok: true };
    if (checkVictory(run)) return { ok: true };
  }
  if (checkVictory(run)) return { ok: true };
  // Timed statuses count down at round's end.
  for (const e of c.enemies) {
    if (e.status.weak > 0) e.status.weak--;
    if (e.status.vulnerable > 0) e.status.vulnerable--;
    if (e.status.frail > 0) e.status.frail--;
  }
  if (c.pStatus.weak > 0) c.pStatus.weak--;
  if (c.pStatus.vulnerable > 0) c.pStatus.vulnerable--;
  if (c.pStatus.frail > 0) c.pStatus.frail--;
  startPlayerTurn(run);
  return { ok: true };
}
