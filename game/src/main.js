// main.js — IRONBLOOM screen flow: title → map → rooms → boss.
// Rendering is string templates per screen with one delegated click
// handler; all rules live in the pure-logic modules.
import { CONFIG } from './config.js';
import { dailySeed } from './rng.js';
import { CARD_BY_ID, cardCost, cardFx } from './cards-data.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics-data.js';
import { newRun } from './game-state.js';
import { startCombat, playCard, endTurn, usePotion } from './combat-engine.js';
import { combatReward, treasureReward } from './rewards.js';
import {
  makeShop, buyCard, buyRelic, buyPotion, removeCardAt,
  restHeal, restUpgrade, pickEvent, applyEventChoice,
} from './shop-events.js';
import { nodeById } from './map-gen.js';
import { sceneSVG } from './scene.js';
import { heroSVG, enemySVG, bossSVG } from './figures.js';
import { topBar, hpBar, statusChips, intentBadge, chainMeter, logPanel, esc } from './render-hud.js';
import { cardHTML, handHTML, pilesHTML, energyOrb } from './render-cards.js';
import { mapHTML } from './render-map.js';
import { floatersHTML, enemySlotLeft } from './fx.js';
import { playSound } from './sound.js';
import { installKeyboard } from './input.js';
import { stageShot } from './shots.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

let state = null;
let ui = {
  screen: 'title', overlay: null, selectedCard: null,
  seedInput: dailySeed(), thorn: 0, toast: null,
  shopRemove: false, restUpgradeMode: false, eventResult: null,
  transitioning: false,
};

if (shotMode) {
  const staged = stageShot(Number(shotMode), params.get('seed') || '7');
  state = staged.state;
  ui = { ...ui, ...staged.ui };
  document.body.classList.add('shot');
}

// ---------------- rendering ----------------
function render() {
  let html = '';
  if (ui.screen === 'title') html = titleHTML();
  else {
    const variant = state.combat && state.combat.kind === 'boss' && ui.screen !== 'map' ? 'boss' : 'battle';
    html = `<div class="stage">${sceneSVG(variant)}<div class="vignette"></div>`;
    if (ui.screen === 'map') html += mapHTML(state);
    else if (ui.screen === 'combat' || ui.screen === 'reward') html += combatHTML();
    else if (ui.screen === 'shop') html += roomBackdrop() + shopHTML();
    else if (ui.screen === 'rest') html += roomBackdrop() + restHTML();
    else if (ui.screen === 'event') html += roomBackdrop() + eventHTML();
    else if (ui.screen === 'victory' || ui.screen === 'defeat') html += endHTML();
    if (ui.screen === 'reward') html += rewardHTML();
    html += topBar(state, ui);
    if (ui.overlay === 'deck') html += deckOverlayHTML();
    if (ui.overlay === 'map') html += `<div class="dim"></div><div style="position:absolute;inset:48px 0 0 0;z-index:49">${mapHTML(state, false)}</div>
      <button class="btn small" data-act="close-overlay" style="position:absolute;right:22px;top:60px;z-index:55">Close [M]</button>`;
    if (ui.toast) html += `<div class="toast">${esc(ui.toast)}</div>`;
    html += '</div>';
  }
  if (ui.overlay === 'help') html += helpHTML();
  app.innerHTML = html;
}

function titleHTML() {
  const thorns = CONFIG.thornNames.map((name, i) =>
    `<button class="thorn-btn${ui.thorn === i ? ' on' : ''}" data-act="thorn" data-i="${i}"
      title="Thorn level ${i}: enemies ${i === 0 ? 'at base strength' : 'hit harder and endure longer'}">
      ${'♠'.repeat(i + 1)} ${name}</button>`).join('');
  return `<div class="stage">${sceneSVG('boss')}<div class="vignette"></div>
    <div style="position:absolute;left:4%;bottom:26px;width:262px;z-index:5"><div class="figure-wrap">${heroSVG()}</div></div>
    <div style="position:absolute;right:1%;bottom:8px;width:470px;z-index:4;opacity:0.96"><div class="figure-wrap">${bossSVG(2)}</div></div>
    <div class="title-wrap">
      <div class="game-title">IRONBLOOM</div>
      <div class="game-subtitle">Thorns of the Clockwork Glasshouse</div>
      <p class="title-blurb">You are the last brass gardener. Climb 8 floors of a moonlit
      clockwork glasshouse, build a deck of shears, venom and thorns, and prune
      <b style="color:#ffb08a">the Thorn Engine</b> before it strangles the bloom.</p>
      <div class="title-controls">
        <input class="seed-input" id="seed-input" value="${esc(ui.seedInput)}" maxlength="24"
          aria-label="Run seed" title="Same seed, same glasshouse">
        <button class="btn" data-act="start" style="font-size:21px;padding:15px 40px">❀ Enter the Glasshouse</button>
        <button class="btn ghost" data-act="daily">☀ Daily seed</button>
        <button class="btn ghost" data-act="help">How to play</button>
      </div>
      <div class="thorn-row"><span style="font-weight:800;color:#b9d8c8">Thorn level:</span>${thorns}</div>
      <p style="margin-top:14px;font-size:14px;color:#b9d8c8;text-shadow:0 2px 6px #000">
        48 cards · 21 pest-machines · 16 relics · exact enemy intents · Bloom Chain combos</p>
    </div></div>`;
}

function roomBackdrop() {
  return `<div style="position:absolute;left:5%;bottom:70px;width:230px;z-index:5"><div class="figure-wrap">${heroSVG()}</div></div>`;
}

function combatHTML() {
  const c = state.combat;
  const isBoss = c.kind === 'boss';
  const heroChips = statusChips(c);
  let html = `<div class="turn-banner">${isBoss ? '♔ THE DOME — FINAL FLOOR' : `Floor ${c.floor} · ${c.kind === 'elite' ? 'ELITE' : 'Battle'}`} · Turn ${c.turn}</div>
  <div class="fighter hero-slot">
    <div class="figure-wrap">${heroSVG()}</div>
    <div class="nameplate">The Brass Gardener</div>
    ${hpBar(state.hp, state.maxHp, 'Your HP')}${heroChips}
  </div>`;
  const aliveCount = c.enemies.filter(e => !e.dead).length;
  c.enemies.forEach((enemy, i) => {
    const left = enemySlotLeft(i, c.enemies.length, isBoss);
    const width = isBoss ? 486 : Math.round((c.enemies.length === 1 ? 305 : c.enemies.length === 2 ? 258 : 212) * enemy.def.size);
    const targetable = ui.selectedCard !== null && !enemy.dead && aliveCount > 1;
    html += `<div class="fighter enemy-slot${isBoss ? ' boss-slot' : ''}${enemy.dead ? ' dead' : ''}${targetable ? ' targetable' : ''}"
      style="left:${left}%;width:${width}px" data-act="enemy" data-i="${i}"
      title="${esc(enemy.name)}${enemy.id === 'thornengine' && enemy.phase === 2 ? ' — PHASE 2' : ''}">
      ${intentBadge(state, enemy)}
      <div class="figure-wrap" style="animation-delay:${i * 0.7}s">${enemySVG(enemy)}</div>
      <div class="nameplate">${esc(enemy.name)}${enemy.id === 'thornengine' && enemy.phase === 2 ? ' · PHASE 2' : ''}</div>
      ${hpBar(Math.max(0, enemy.hp), enemy.maxHp, enemy.name)}
      ${statusChips(enemy)}
    </div>`;
  });
  html += floatersHTML(state);
  if (ui.screen === 'combat') {
    html += chainMeter(c) + logPanel(state) + energyOrb(c) + pilesHTML(c)
      + `<button class="end-turn" data-act="end-turn" ${c.over ? 'disabled' : ''}>END TURN<small>PRESS E</small></button>`
      + handHTML(state, ui);
    if (ui.selectedCard !== null) {
      html += `<div class="toast">Choose a target — click an enemy (or press its number)</div>`;
    }
  }
  return html;
}

function rewardHTML() {
  const r = state.reward;
  const loot = [`<span class="loot-chip">⬢ +${r.gold} gold</span>`];
  if (r.relic) loot.push(`<span class="loot-chip">${RELIC_BY_ID[r.relic].glyph} ${esc(RELIC_BY_ID[r.relic].name)} — ${esc(RELIC_BY_ID[r.relic].text)}</span>`);
  if (r.potion) loot.push(`<span class="loot-chip">${POTION_BY_ID[r.potion].glyph} ${esc(POTION_BY_ID[r.potion].name)}</span>`);
  const title = r.kind === 'treasure' ? '⬡ A Cache in the Roots'
    : r.kind === 'elite' ? '♛ Elite Pruned!' : '⚔ Room Cleared';
  return `<div class="dim"></div><div class="panel" style="width:860px">
    <h2>${title}</h2>
    <div class="reward-loot">${loot.join('')}</div>
    <p>Add a card to your deck — or skip and stay lean.</p>
    <div class="reward-cards">${r.choices.map((inst, i) =>
      cardHTML(inst, { size: 'big', act: 'reward', index: i })).join('')}</div>
    <button class="btn ghost" data-act="reward-skip">Skip — take nothing</button>
  </div>`;
}

function shopHTML() {
  const shop = state.shop;
  if (ui.shopRemove) {
    return `<div class="dim"></div><div class="panel" style="width:940px">
      <h2>✂ Prune a Card</h2><p>Remove one card from your deck for ⬢ ${shop.removeCost}.</p>
      <div class="deck-grid">${state.deck.map((inst, i) =>
        cardHTML(inst, { size: 'mini', act: 'remove-pick', index: i })).join('')}</div>
      <button class="btn ghost" data-act="shop-back">Back</button></div>`;
  }
  const cards = shop.cards.map((item, i) => `
    <div class="shop-item${item.sold ? ' sold' : ''}${state.gold < item.cost ? ' cant' : ''}">
      ${cardHTML(item.inst, { size: 'mini', act: item.sold ? null : 'shop-card', index: i })}
      <div class="price-tag">${item.sold ? 'SOLD' : '⬢ ' + item.cost}</div>
    </div>`).join('');
  const relic = shop.relic ? `<div class="shop-item${shop.relic.sold ? ' sold' : ''}">
      <button class="btn ghost" data-act="shop-relic" style="min-width:210px">
      ${RELIC_BY_ID[shop.relic.id].glyph} ${esc(RELIC_BY_ID[shop.relic.id].name)}<br>
      <small>${esc(RELIC_BY_ID[shop.relic.id].text)}</small></button>
      <div class="price-tag">${shop.relic.sold ? 'SOLD' : '⬢ ' + shop.relic.cost}</div></div>` : '';
  const potions = shop.potions.map((item, i) => `<div class="shop-item${item.sold ? ' sold' : ''}">
      <button class="btn ghost" data-act="shop-potion" data-i="${i}" style="min-width:170px">
      ${POTION_BY_ID[item.id].glyph} ${esc(POTION_BY_ID[item.id].name)}<br>
      <small>${esc(POTION_BY_ID[item.id].text)}</small></button>
      <div class="price-tag">${item.sold ? 'SOLD' : '⬢ ' + item.cost}</div></div>`).join('');
  return `<div class="dim"></div><div class="panel" style="width:1020px">
    <h2>⚖ The Merchant Moth</h2>
    <p>"Fine wares, gardener. You have <b style="color:#ffd76a">⬢ ${state.gold}</b>."</p>
    <div class="shop-grid">${cards}</div>
    <div class="shop-grid">${relic}${potions}
      <div class="shop-item"><button class="btn ghost" data-act="shop-remove" ${shop.removed ? 'disabled' : ''}
        style="min-width:190px">✂ Prune a card<br><small>Remove one card from your deck</small></button>
        <div class="price-tag">${shop.removed ? 'DONE' : '⬢ ' + shop.removeCost}</div></div>
    </div>
    <button class="btn" data-act="leave-room">Leave the stall →</button>
  </div>`;
}

function restHTML() {
  if (ui.restUpgradeMode) {
    return `<div class="dim"></div><div class="panel" style="width:940px">
      <h2>⚙ The Workbench</h2><p>Upgrade one card — it gains its <b>+</b> form forever.</p>
      <div class="deck-grid">${state.deck.map((inst, i) =>
        cardHTML(inst, { size: 'mini', act: inst.up ? null : 'upgrade-pick', index: i, playable: !inst.up })).join('')}</div>
      <button class="btn ghost" data-act="rest-back">Back</button></div>`;
  }
  const healAmt = Math.round(state.maxHp * CONFIG.restHealFrac);
  return `<div class="dim"></div><div class="panel" style="width:640px">
    <div class="event-glyph">☾</div>
    <h2>A Quiet Bench</h2>
    <p>Moonlight pools on a gardener's bench. Somewhere above, gears tick.
    You are at <b style="color:#ffd76a">♥ ${state.hp} / ${state.maxHp}</b>.</p>
    <div class="choice-list">
      <button class="btn" data-act="rest-heal">☾ Rest — heal ${healAmt} HP</button>
      <button class="btn ghost" data-act="rest-upgrade">⚙ Tinker — upgrade a card</button>
    </div></div>`;
}

function eventHTML() {
  const ev = state.event;
  if (ui.eventResult) {
    return `<div class="dim"></div><div class="panel" style="width:640px">
      <div class="event-glyph">${ev.glyph}</div><h2>${esc(ev.title)}</h2>
      <p>${esc(ui.eventResult)}</p>
      <button class="btn" data-act="leave-room">Climb on →</button></div>`;
  }
  return `<div class="dim"></div><div class="panel" style="width:680px">
    <div class="event-glyph">${ev.glyph}</div><h2>${esc(ev.title)}</h2>
    <p>${esc(ev.text)}</p>
    <div class="choice-list">${ev.choices.map((ch, i) =>
      `<button class="btn${i ? ' ghost' : ''}" data-act="event-choice" data-i="${i}">${esc(ch.label)}</button>`).join('')}
    </div></div>`;
}

function endHTML() {
  const won = ui.screen === 'victory';
  const s = state.stats;
  return `<div class="dim"></div><div class="panel" style="width:760px">
    <div class="event-glyph">${won ? '❀' : '♠'}</div>
    <h2>${won ? 'THE GLASSHOUSE BLOOMS' : 'PRUNED'}</h2>
    <p>${won
      ? 'The Thorn Engine collapses into a cathedral of rust and petals. Dawn comes through the cracked dome, and every sleeping seed wakes at once.'
      : `The pest-machines drag your brass shell to the compost heap on floor ${state.floor}. The glasshouse keeps its thorns — this time.`}</p>
    <div class="stats-row">
      <div><b>${state.floor}/8</b><span>floor reached</span></div>
      <div><b>${s.battles}</b><span>battles won</span></div>
      <div><b>${s.elites}</b><span>elites pruned</span></div>
      <div><b>${s.cardsPlayed}</b><span>cards played</span></div>
      <div><b>${s.damageDealt}</b><span>damage dealt</span></div>
      <div><b>${state.deck.length}</b><span>deck size</span></div>
    </div>
    <p style="color:#b9d8c8">Seed ${esc(state.seed)} · Thorn level ${state.thorn} · ${state.relics.length} relics</p>
    <button class="btn" data-act="again">❀ New run</button>
    <button class="btn ghost" data-act="retry-seed">Retry this seed</button>
  </div>`;
}

function deckOverlayHTML() {
  const sorted = state.deck.slice().sort((a, b) =>
    CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  return `<div class="dim"></div><div class="panel" style="width:1000px">
    <h2>▤ Your Deck (${state.deck.length})</h2>
    <div class="deck-grid">${sorted.map(inst => cardHTML(inst, { size: 'mini' })).join('')}</div>
    <button class="btn" data-act="close-overlay">Close [D]</button></div>`;
}

function helpHTML() {
  return `<div class="dim"></div><div class="panel" style="width:760px;z-index:70">
    <h2>❦ How to Play</h2>
    <div class="help-grid">
      <p><b>Climb:</b> pick glowing rooms on the map — battles, elites, shops, rests,
      events, treasure — up 8 floors to the Thorn Engine.</p>
      <p><b>Fight:</b> you have <b>3 Energy</b> and a hand of 5 each turn. Enemy
      <b>intent badges</b> show the exact damage coming — block it, kill first, or eat it.</p>
      <p><b>Bloom Chain:</b> alternate Attack / Skill / Power cards in one turn.
      Chain 3: attacks +2, Block +3. Chain 5: <b>FULL BLOOM</b> — +1 Energy, draw 1.</p>
      <p><b>Build:</b> after battles add 1 of 3 cards (or skip). Poison, Thorns, Block,
      draw and Energy archetypes all bloom. Elites drop relics; potions are one-click saves.</p>
      <p><b>Keys:</b> 1–9 play card / pick target · E end turn · M map · D deck · Esc close.</p>
    </div>
    <button class="btn" data-act="close-overlay">Back</button></div>`;
}

// ---------------- flow ----------------
function toast(msg) {
  ui.toast = msg;
  render();
  setTimeout(() => { if (ui.toast === msg) { ui.toast = null; render(); } }, 2400);
}

function startRun(seed, thorn) {
  state = newRun(seed || dailySeed(), thorn);
  ui = { ...ui, screen: 'map', overlay: null, selectedCard: null, eventResult: null, transitioning: false };
  playSound('bloom');
  render();
}

function enterNode(id) {
  const node = nodeById(state.map, id);
  if (!node) return;
  state.currentNodeId = id;
  node.visited = true;
  state.floor = node.row + 1;
  ui.selectedCard = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(state, node.type);
    ui.screen = 'combat';
    playSound(node.type === 'boss' ? 'boss' : 'turn');
  } else if (node.type === 'treasure') {
    state.reward = treasureReward(state);
    state.combat = null;
    ui.screen = 'reward';
    playSound('coin');
  } else if (node.type === 'shop') {
    state.shop = makeShop(state);
    ui.shopRemove = false;
    ui.screen = 'shop';
  } else if (node.type === 'rest') {
    ui.restUpgradeMode = false;
    ui.screen = 'rest';
  } else if (node.type === 'event') {
    state.event = pickEvent(state);
    ui.eventResult = null;
    ui.screen = 'event';
  }
  render();
}

function afterCombat() {
  const c = state.combat;
  ui.transitioning = false;
  if (!c.won || state.over) {
    ui.screen = 'defeat';
    playSound('lose');
  } else if (c.kind === 'boss') {
    ui.screen = 'victory';
    playSound('win');
  } else {
    state.reward = combatReward(state, c.kind);
    ui.screen = 'reward';
    playSound('coin');
  }
  render();
}

function maybeCombatEnd() {
  const c = state.combat;
  if (c && c.over && !ui.transitioning) {
    ui.transitioning = true;
    ui.selectedCard = null;
    render();
    setTimeout(afterCombat, shotMode ? 0 : 1050);
    return true;
  }
  return false;
}

function needsTarget(inst) {
  const fx = cardFx(CARD_BY_ID[inst.id], inst.up);
  return !fx.aoe && (fx.dmg || fx.poison || fx.weak || fx.vuln);
}

function tryPlayCard(handIdx, targetIdx = null) {
  const c = state.combat;
  if (!c || c.over || ui.screen !== 'combat') return;
  const inst = c.hand[handIdx];
  if (!inst) return;
  const def = CARD_BY_ID[inst.id];
  if (cardCost(def, inst.up) > c.energy) { toast('Not enough Energy'); return; }
  const alive = c.enemies.filter(e => !e.dead);
  if (targetIdx === null && needsTarget(inst) && alive.length > 1) {
    ui.selectedCard = ui.selectedCard === handIdx ? null : handIdx;
    render();
    return;
  }
  const fxBefore = c.fx.length;
  if (playCard(state, handIdx, targetIdx ?? c.enemies.findIndex(e => !e.dead))) {
    ui.selectedCard = null;
    const newFx = c.fx.slice(fxBefore);
    playSound(newFx.some(f => f.kind === 'bloom') ? 'bloom'
      : def.type === 'attack' ? 'hit' : 'card');
    if (!maybeCombatEnd()) render();
  }
}

function doEndTurn() {
  const c = state.combat;
  if (!c || c.over || ui.screen !== 'combat' || ui.transitioning) return;
  ui.selectedCard = null;
  endTurn(state);
  playSound(state.over ? 'hurt' : 'turn');
  if (!maybeCombatEnd()) render();
}

const actions = {
  'start': () => {
    const input = document.getElementById('seed-input');
    startRun(input ? input.value.trim() : ui.seedInput, ui.thorn);
  },
  'daily': () => { ui.seedInput = dailySeed(); render(); },
  'thorn': (el) => { ui.thorn = Number(el.dataset.i); render(); },
  'help': () => { ui.overlay = 'help'; render(); },
  'close-overlay': () => { ui.overlay = null; render(); },
  'deck': () => { if (state) { ui.overlay = ui.overlay === 'deck' ? null : 'deck'; render(); } },
  'node': (el) => enterNode(el.dataset.id),
  'card': (el) => tryPlayCard(Number(el.dataset.i)),
  'enemy': (el) => {
    if (ui.selectedCard !== null) tryPlayCard(ui.selectedCard, Number(el.dataset.i));
  },
  'end-turn': () => doEndTurn(),
  'potion': (el) => {
    if (ui.screen !== 'combat') { toast('Potions are drunk in combat'); return; }
    if (usePotion(state, Number(el.dataset.i))) {
      playSound('potion');
      if (!maybeCombatEnd()) render();
    }
  },
  'reward': (el) => {
    const inst = state.reward.choices[Number(el.dataset.i)];
    if (inst) state.deck.push(inst);
    state.reward = null; state.combat = null;
    ui.screen = 'map';
    playSound('card');
    render();
  },
  'reward-skip': () => {
    state.reward = null; state.combat = null;
    ui.screen = 'map';
    render();
  },
  'shop-card': (el) => { if (buyCard(state, Number(el.dataset.i))) playSound('coin'); else toast('Not enough gold'); render(); },
  'shop-relic': () => { if (buyRelic(state)) playSound('coin'); else toast('Not enough gold'); render(); },
  'shop-potion': (el) => { if (buyPotion(state, Number(el.dataset.i))) playSound('coin'); else toast('Cannot buy that potion'); render(); },
  'shop-remove': () => { ui.shopRemove = true; render(); },
  'shop-back': () => { ui.shopRemove = false; render(); },
  'remove-pick': (el) => {
    if (removeCardAt(state, Number(el.dataset.i))) { ui.shopRemove = false; playSound('card'); }
    else toast('Not enough gold');
    render();
  },
  'rest-heal': () => { restHeal(state); playSound('potion'); ui.screen = 'map'; render(); },
  'rest-upgrade': () => { ui.restUpgradeMode = true; render(); },
  'rest-back': () => { ui.restUpgradeMode = false; render(); },
  'upgrade-pick': (el) => {
    if (restUpgrade(state, Number(el.dataset.i))) { playSound('bloom'); ui.screen = 'map'; }
    render();
  },
  'event-choice': (el) => {
    ui.eventResult = applyEventChoice(state, state.event, Number(el.dataset.i));
    playSound('coin');
    if (state.over) { ui.screen = 'defeat'; playSound('lose'); }
    render();
  },
  'leave-room': () => { ui.eventResult = null; ui.screen = 'map'; render(); },
  'again': () => { ui.screen = 'title'; ui.overlay = null; state = null; render(); },
  'retry-seed': () => startRun(state.seed, state.thorn),
};

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || ui.transitioning && el.dataset.act !== 'close-overlay') return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el);
});

installKeyboard({
  onNumber: (i) => {
    if (ui.screen !== 'combat' || !state || !state.combat) return;
    if (ui.selectedCard !== null && state.combat.enemies[i] && !state.combat.enemies[i].dead) {
      tryPlayCard(ui.selectedCard, i);
    } else tryPlayCard(i);
  },
  onEndTurn: () => doEndTurn(),
  onMap: () => {
    if (ui.screen === 'combat') { ui.overlay = ui.overlay === 'map' ? null : 'map'; render(); }
  },
  onDeck: () => actions.deck(),
  onEscape: () => { ui.overlay = null; ui.selectedCard = null; render(); },
  onEnter: () => { if (ui.screen === 'title') actions.start(); },
  onSeedEnter: () => { if (ui.screen === 'title') actions.start(); },
});

render();
