// render-hud.js — the top bar, HP bars, status chips and intent badges.
// Intents show the EXACT number after every modifier, so planning a
// turn is arithmetic, not guesswork.
import { CONFIG } from './config.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics-data.js';
import { enemyIntent } from './combat-engine.js';

export const esc = s => String(s).replace(/[&<>"]/g, ch =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function hpBar(hp, maxHp, label) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="bar" role="img" aria-label="${label || 'HP'} ${hp} of ${maxHp}">
    <div style="width:${pct}%"></div><span>♥ ${hp} / ${maxHp}</span></div>`;
}

export function topBar(state, ui) {
  const pips = Array.from({ length: CONFIG.floors }, (_, i) => {
    const f = i + 1;
    const cls = f < state.floor ? 'done' : f === state.floor ? 'now' : '';
    return `<i class="${cls}${f === CONFIG.floors ? ' boss' : ''}" title="Floor ${f}"></i>`;
  }).join('');
  const relics = state.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-ico" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}</div>`;
  }).join('');
  const potions = Array.from({ length: state.potionSlots }, (_, i) => {
    const id = state.potions[i];
    if (!id) return `<div class="potion-slot empty" title="Empty potion slot">·</div>`;
    const p = POTION_BY_ID[id];
    return `<button class="potion-slot full" data-act="potion" data-i="${i}"
      title="${esc(p.name)} — ${esc(p.text)} (click in combat to drink)"
      style="color:hsl(${p.hue} 85% 74%)">${p.glyph}</button>`;
  }).join('');
  return `<div class="topbar">
    <div class="brand">❀ IRONBLOOM</div>
    <div class="hp-wrap">${hpBar(state.hp, state.maxHp, 'Your HP')}</div>
    <div class="hud-stat" title="Gold"><span class="ico" style="color:#ffd76a">⬢</span>${state.gold}</div>
    <div class="hud-stat" title="Floor">Floor ${Math.max(1, state.floor)}<span class="floor-pips">${pips}</span></div>
    <button class="hud-stat" data-act="deck" title="View deck (D)"
      style="background:none;border:none;color:#f3e5c3;cursor:pointer">
      <span class="ico">▤</span>${state.deck.length}</button>
    <div class="relic-row">${relics}</div>
    <div class="potion-row">${potions}</div>
    <div class="seed-tag">seed ${esc(state.seed)} · Thorn ${state.thorn}</div>
  </div>`;
}

const CHIP_DEFS = [
  ['block', '⛨ Block', 'block-chip'], ['str', 'Ψ Strength', ''],
  ['thorns', '♠ Thorns', ''], ['regen', '✚ Regen', ''],
  ['poison', '☠ Poison', 'bad'], ['weak', '▽ Weak', 'bad'], ['vuln', '◎ Vulnerable', 'bad'],
];
export function statusChips(fighter) {
  const chips = CHIP_DEFS
    .filter(([key]) => fighter[key] > 0)
    .map(([key, label, cls]) => `<span class="chip ${cls}">${label} ${fighter[key]}</span>`)
    .join('');
  return chips ? `<div class="chips">${chips}</div>` : '';
}

// The intent badge: icon + exact number + plain-English label.
export function intentBadge(state, enemy) {
  if (enemy.dead) return '';
  const { move, dmg, hits } = enemyIntent(state, enemy);
  const parts = [];
  let danger = false;
  if (move.d) {
    parts.push(`⚔ ${dmg}${hits > 1 ? '×' + hits : ''}`);
    danger = dmg * hits >= 14;
  }
  if (move.block) parts.push(`⛨ ${move.block}`);
  if (move.str) parts.push(`Ψ +${move.str}`);
  if (move.heal) parts.push(`✚ ${move.heal}`);
  if (move.weak) parts.push(`▽ Weak ${move.weak}`);
  if (move.vuln) parts.push(`◎ Vuln ${move.vuln}`);
  if (move.poison) parts.push(`☠ ${move.poison}`);
  if (move.summon) parts.push('⬡ Summons!');
  const label = move.d ? 'attacking' : move.summon ? 'hatching' : move.block ? 'defending'
    : move.str ? 'growing stronger' : 'scheming';
  return `<div class="intent${danger ? ' danger' : ''}" title="Exact intent: ${esc(parts.join(', '))}">
    ${parts.join(' &nbsp;·&nbsp; ')}<span class="sub">${label}</span></div>`;
}

export function chainMeter(combat) {
  const pips = Array.from({ length: CONFIG.chainTier2 }, (_, i) =>
    `<i class="${i < combat.chain ? 'on' : ''}"></i>`).join('');
  const note = combat.chain >= CONFIG.chainTier2 ? 'FULL BLOOM!'
    : combat.chain >= CONFIG.chainTier1 ? '+2 dmg · +3 Block'
    : 'alternate card types';
  return `<div class="chain-meter${combat.chain >= CONFIG.chainTier1 ? ' hot' : ''}"
    title="Bloom Chain: alternate Attack/Skill/Power. Chain ${CONFIG.chainTier1}: attacks +2, Block +3. Chain ${CONFIG.chainTier2}: +1 Energy, draw 1.">
    ❀ BLOOM CHAIN ×${combat.chain}<span class="pips">${pips}</span><span>${note}</span></div>`;
}

export function logPanel(state) {
  const lines = state.log.slice(-5).map(l => `<div>${esc(l)}</div>`).join('');
  return `<div class="log-panel"><h3>❦ GLASSHOUSE LOG</h3>${lines}</div>`;
}
