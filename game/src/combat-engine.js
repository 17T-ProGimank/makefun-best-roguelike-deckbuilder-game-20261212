// combat-engine.js — turn-based combat: hand, Energy, piles, statuses,
// exact enemy intents and the Bloom Chain combo meter.
// Pure logic (no DOM): the greedy-bot self-test drives this same code.
import { CONFIG } from './config.js';
import { CARD_BY_ID, cardCost, cardFx, cardName } from './cards-data.js';
import { ENEMY_BY_ID, BOSS_PHASE2, pickEncounter } from './enemies-data.js';
import { POTION_BY_ID } from './relics-data.js';
import { hasRelic, heal, damagePlayer } from './game-state.js';

export function makeEnemy(state, id, floor) {
  const def = ENEMY_BY_ID[id];
  const scale = CONFIG.enemyHpScale * (1 + CONFIG.enemyHpPerFloor * (floor - 1)) * CONFIG.thornHp[state.thorn];
  const hp = Math.round(def.hp * scale * (0.92 + state.rng.next() * 0.16));
  return {
    id, def, name: def.name, hp, maxHp: hp, block: 0,
    str: 0, weak: 0, vuln: 0, poison: 0, moveIdx: state.rng.int(0, def.moves.length - 1),
    phase: 1, flash: 0,
  };
}

export function startCombat(state, kind) {
  const floor = state.floor;
  const ids = pickEncounter(state.rng, floor, kind);
  const c = {
    kind, floor, turn: 0, over: false, won: false,
    enemies: ids.map(id => makeEnemy(state, id, floor)),
    drawPile: state.rng.shuffle(state.deck.slice()),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: CONFIG.baseEnergy,
    block: 0, str: 0, weak: 0, vuln: 0, poison: 0, thorns: 0, regen: 0,
    energyPerTurn: 0, drawPerTurn: 0, atkBonus: 0,
    chain: 0, lastType: null, chainTier2Used: false, chainDrawUsed: false,
    fx: [], // floating numbers / flashes for the renderer
  };
  state.combat = c;
  if (hasRelic(state, 'brassheart')) c.block += 8;
  if (hasRelic(state, 'sunlens')) c.str += 1;
  if (hasRelic(state, 'thornring')) c.thorns += 3;
  if (hasRelic(state, 'glassrose')) c.regen += 2;
  state.log.push(kind === 'boss' ? 'THE THORN ENGINE wakes beneath the dome.'
    : `Floor ${floor}: ${c.enemies.map(e => e.name).join(' + ')} bars the path.`);
  beginPlayerTurn(state, true);
  return c;
}

function drawCards(state, n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = state.rng.shuffle(c.discardPile);
      c.discardPile = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(state, first = false) {
  const c = state.combat;
  c.turn++;
  state.stats.turns++;
  // Poison ticks, then Regen, then Block falls away.
  if (c.poison > 0) {
    state.log.push(`Poison bites you for ${c.poison}.`);
    c.fx.push({ target: 'hero', text: `-${c.poison} ☠`, kind: 'poison' });
    if (!damagePlayer(state, c.poison)) { c.over = true; return; }
    c.poison = Math.max(0, c.poison - 1);
  }
  if (c.regen > 0) heal(state, c.regen);
  if (!first) c.block = 0;
  c.energy = c.maxEnergy + c.energyPerTurn
    + (first && hasRelic(state, 'pressuregauge') ? 1 : 0)
    + (c.turn % 3 === 0 && hasRelic(state, 'secondhand') ? 1 : 0);
  c.chain = 0; c.lastType = null; c.chainTier2Used = false; c.chainDrawUsed = false;
  drawCards(state, CONFIG.handSize + c.drawPerTurn
    + (first && hasRelic(state, 'seedvault') ? 1 : 0));
}

// The exact move an enemy will make, with damage after all modifiers.
export function enemyIntent(state, enemy) {
  const c = state.combat;
  const moves = enemy.id === 'thornengine' && enemy.phase === 2 ? BOSS_PHASE2 : enemy.def.moves;
  const move = moves[enemy.moveIdx % moves.length];
  let dmg = 0;
  if (move.d) {
    dmg = move.d + enemy.str;
    dmg = Math.max(1, Math.round(dmg * CONFIG.enemyDmgScale * (1 + CONFIG.enemyDmgPerFloor * (c.floor - 1)) * CONFIG.thornDmg[state.thorn]));
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  }
  return { move, dmg, hits: move.h || 1 };
}

function hitEnemy(state, enemy, raw, source) {
  const c = state.combat;
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const through = dmg - blocked;
  enemy.hp -= through;
  enemy.flash = 1;
  state.stats.damageDealt += through;
  c.fx.push({ target: enemy, text: through > 0 ? `-${through}` : 'BLOCKED', kind: source || 'hit' });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    state.log.push(`${enemy.name} shatters into gears and petals.`);
    c.fx.push({ target: enemy, text: '✦ SLAIN', kind: 'kill' });
  } else if (enemy.id === 'thornengine' && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2;
    enemy.moveIdx = 0;
    enemy.str += 2;
    state.log.push('THE THORN ENGINE splits its furnace heart — PHASE TWO!');
    c.fx.push({ target: enemy, text: '⚠ PHASE 2', kind: 'kill' });
  }
}

function hitPlayer(state, raw, attacker) {
  const c = state.combat;
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  const through = raw - blocked;
  if (through > 0) {
    c.fx.push({ target: 'hero', text: `-${through}`, kind: 'hurt' });
    if (!damagePlayer(state, through)) { c.over = true; return; }
  } else {
    c.fx.push({ target: 'hero', text: 'BLOCKED', kind: 'block' });
  }
  if (attacker && c.thorns > 0 && !attacker.dead) {
    hitEnemy(state, attacker, c.thorns, 'thorns');
  }
}

export function playCard(state, handIdx, targetIdx = 0) {
  const c = state.combat;
  if (!c || c.over) return false;
  const inst = c.hand[handIdx];
  if (!inst) return false;
  const def = CARD_BY_ID[inst.id];
  const cost = cardCost(def, inst.up);
  if (cost > c.energy) return false;
  const fx = cardFx(def, inst.up);
  const alive = c.enemies.filter(e => !e.dead);
  let target = c.enemies[targetIdx];
  if (!target || target.dead) target = alive[0];
  if (fx.dmg && !fx.aoe && !target) return false;

  c.energy -= cost;
  c.hand.splice(handIdx, 1);
  state.stats.cardsPlayed++;

  // Bloom Chain: alternating card types feeds the bloom.
  c.chain = (c.lastType && c.lastType !== def.type) ? c.chain + 1 : Math.max(c.chain, 1);
  if (c.lastType === def.type) c.chain = Math.max(1, c.chain - 1);
  c.lastType = def.type;
  const chainAtk = c.chain >= CONFIG.chainTier1 ? CONFIG.chainAtkBonus : 0;
  if (c.chain >= CONFIG.chainTier1 && hasRelic(state, 'bloomcharm') && !c.chainDrawUsed) {
    c.chainDrawUsed = true; drawCards(state, 1);
  }
  if (c.chain >= CONFIG.chainTier2 && !c.chainTier2Used) {
    c.chainTier2Used = true;
    c.energy += 1;
    drawCards(state, 1);
    state.log.push('✿ FULL BLOOM! +1 Energy, draw 1.');
    c.fx.push({ target: 'hero', text: '✿ FULL BLOOM', kind: 'bloom' });
  }

  const targets = fx.aoe ? alive : (target ? [target] : []);
  if (fx.dmg) {
    let per = fx.dmg + c.str + c.atkBonus + chainAtk + (hasRelic(state, 'whetstone') ? 1 : 0);
    if (c.weak > 0) per = Math.floor(per * 0.75);
    for (const t of targets) for (let h = 0; h < (fx.hits || 1); h++) if (!t.dead) hitEnemy(state, t, per);
  }
  for (const t of targets) {
    if (t.dead) continue;
    if (fx.poison) t.poison += fx.poison;
    if (fx.weak) t.weak += fx.weak;
    if (fx.vuln) t.vuln += fx.vuln;
  }
  if (fx.block) c.block += fx.block + (c.chain >= CONFIG.chainTier1 ? CONFIG.chainBlockBonus : 0);
  if (fx.str) c.str += fx.str;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.regen) c.regen += fx.regen;
  if (fx.heal) heal(state, fx.heal);
  if (fx.energy) c.energy += fx.energy;
  if (fx.energyPerTurn) c.energyPerTurn += fx.energyPerTurn;
  if (fx.drawPerTurn) c.drawPerTurn += fx.drawPerTurn;
  if (fx.atkBonus) c.atkBonus += fx.atkBonus;
  if (fx.draw) drawCards(state, fx.draw);
  state.log.push(`You play ${cardName(def, inst.up)}${c.chain >= 2 ? ` (Chain ×${c.chain})` : ''}.`);

  if (def.type === 'power' || fx.exhaust) c.exhaustPile.push(inst);
  else c.discardPile.push(inst);
  checkCombatEnd(state);
  return true;
}

export function usePotion(state, potionIdx) {
  const c = state.combat;
  if (!c || c.over) return false;
  const id = state.potions[potionIdx];
  if (!id) return false;
  const fx = POTION_BY_ID[id].fx;
  state.potions.splice(potionIdx, 1);
  if (fx.heal) heal(state, fx.heal);
  if (fx.energy) c.energy += fx.energy;
  if (fx.block) c.block += fx.block;
  if (fx.str) c.str += fx.str;
  if (fx.draw) drawCards(state, fx.draw);
  const alive = c.enemies.filter(e => !e.dead);
  if (fx.poison) for (const t of alive) t.poison += fx.poison;
  if (fx.dmg) for (const t of alive) hitEnemy(state, t, fx.dmg);
  state.log.push(`You quaff ${POTION_BY_ID[id].name}.`);
  checkCombatEnd(state);
  return true;
}

export function endTurn(state) {
  const c = state.combat;
  if (!c || c.over) return;
  c.discardPile.push(...c.hand);
  c.hand = [];
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  // Enemy phase.
  for (const enemy of c.enemies) {
    if (enemy.dead || state.over) continue;
    if (enemy.poison > 0) {
      const tick = enemy.poison + (hasRelic(state, 'venomstill') ? 1 : 0);
      enemy.hp -= tick;
      c.fx.push({ target: enemy, text: `-${tick} ☠`, kind: 'poison' });
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { enemy.dead = true; state.log.push(`${enemy.name} dissolves in venom.`); continue; }
      if (enemy.id === 'thornengine' && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2) {
        enemy.phase = 2; enemy.moveIdx = 0; enemy.str += 2;
        state.log.push('THE THORN ENGINE splits its furnace heart — PHASE TWO!');
      }
    }
    enemy.block = 0;
    const { move, dmg, hits } = enemyIntent(state, enemy);
    if (move.d) for (let h = 0; h < hits; h++) { hitPlayer(state, dmg, enemy); if (state.over) break; }
    if (move.block) enemy.block += move.block;
    if (move.str) enemy.str += move.str;
    if (move.heal) enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
    if (move.weak) c.weak += move.weak;
    if (move.vuln) c.vuln += move.vuln;
    if (move.poison) c.poison += move.poison;
    if (move.summon && c.enemies.filter(e => !e.dead).length < 4) {
      const add = makeEnemy(state, move.summon, c.floor);
      c.enemies.push(add);
      state.log.push(`${enemy.name} hatches a ${add.name}!`);
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    enemy.moveIdx++;
  }
  if (checkCombatEnd(state)) return;
  if (!state.over) beginPlayerTurn(state);
}

export function checkCombatEnd(state) {
  const c = state.combat;
  if (!c || c.over) return c && c.over;
  if (state.over) { c.over = true; c.won = false; return true; }
  if (c.enemies.every(e => e.dead)) {
    c.over = true; c.won = true;
    state.stats.battles++;
    if (c.kind === 'elite') state.stats.elites++;
    heal(state, CONFIG.mendAfterBattle + (hasRelic(state, 'mossboots') ? 6 : 0));
    return true;
  }
  return false;
}

// Total damage heading at the player next enemy phase (for UI + bot).
export function incomingDamage(state) {
  const c = state.combat;
  return c.enemies.filter(e => !e.dead).reduce((sum, e) => {
    const { dmg, hits } = enemyIntent(state, e);
    return sum + dmg * hits;
  }, 0);
}
