// render.js — all DOM rendering. Pure string templates from (run, ui);
// input.js delegates clicks via data-action attributes, main.js owns state.
// Figures are inline SVG drawn in code: each pest kind has its own silhouette.
import { CONFIG, NODE_META, STATUS_META, RARITY_COLORS } from './config.js';
import { cardCost, cardDef, cardName, cardText } from './cards.js';
import { intentOf } from './combat.js';
import { availableNodes } from './map.js';
import { RELIC_BY_ID, POTION_BY_ID, restHealAmount } from './rewards.js';
import { runScore, runElapsedSeconds } from './state.js';
import { sound } from './sound.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- SVG figures ----------
function gear(cx, cy, r, color, teeth = 8) {
  let spokes = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    spokes += `<rect x="${cx + Math.cos(a) * r - 3}" y="${cy + Math.sin(a) * r - 3}" width="6" height="6" rx="1" fill="${color}" transform="rotate(${a * 57.3} ${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r})"/>`;
  }
  return `${spokes}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.45}" fill="#10201c"/>`;
}
const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9a8"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#1a1207"/>`;

export function figure(kind, color) {
  const dark = '#10201c', brass = '#c9973f';
  const bodies = {
    gardener: `<ellipse cx="60" cy="128" rx="34" ry="7" fill="rgba(0,0,0,.35)"/>
      <rect x="48" y="96" width="10" height="30" rx="4" fill="${brass}"/><rect x="64" y="96" width="10" height="30" rx="4" fill="${brass}"/>
      <path d="M38 58 Q60 44 82 58 L88 102 Q60 112 32 102 Z" fill="#1f5c4d" stroke="${brass}" stroke-width="3"/>
      ${gear(60, 80, 13, brass)}<circle cx="60" cy="80" r="5" fill="#7fd4c1"/>
      <path d="M36 62 Q18 78 14 96" stroke="${brass}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M84 62 Q102 50 108 34" stroke="${brass}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M108 34 L118 16 M108 34 L96 18" stroke="#dfe8e2" stroke-width="4" stroke-linecap="round"/>
      <circle cx="60" cy="40" r="17" fill="${brass}"/>${eye(53, 40)}${eye(67, 40)}
      <path d="M52 50 Q60 55 68 50" stroke="${dark}" stroke-width="2.5" fill="none"/>
      <ellipse cx="60" cy="24" rx="30" ry="7" fill="#2e7d5b"/><path d="M42 24 Q44 6 60 5 Q76 6 78 24 Z" fill="#2e7d5b" stroke="${brass}" stroke-width="2"/>
      <path d="M60 5 Q66 -4 76 -3 Q72 6 62 8" fill="#57b368"/>`,
    drone: `<ellipse cx="60" cy="122" rx="30" ry="6" fill="rgba(0,0,0,.35)"/>
      <ellipse cx="26" cy="46" rx="24" ry="10" fill="rgba(220,240,235,.55)" transform="rotate(-24 26 46)"/>
      <ellipse cx="94" cy="46" rx="24" ry="10" fill="rgba(220,240,235,.55)" transform="rotate(24 94 46)"/>
      <ellipse cx="60" cy="80" rx="34" ry="40" fill="${color}"/><path d="M28 66 Q60 54 92 66 M27 86 Q60 74 93 86" stroke="${dark}" stroke-width="4" fill="none" opacity=".45"/>
      ${eye(48, 70, 6)}${eye(72, 70, 6)}<path d="M48 96 Q60 88 72 96" stroke="${dark}" stroke-width="3" fill="none"/>
      <path d="M60 40 L60 24 M60 24 L48 14 M60 24 L72 14" stroke="${brass}" stroke-width="3"/><circle cx="48" cy="13" r="4" fill="${brass}"/><circle cx="72" cy="13" r="4" fill="${brass}"/>
      <path d="M40 114 L34 128 M60 118 L60 130 M80 114 L86 128" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>`,
    mite: `<ellipse cx="60" cy="120" rx="34" ry="6" fill="rgba(0,0,0,.35)"/>
      ${[0, 1, 2].map((i) => `<path d="M34 ${74 + i * 14} L12 ${86 + i * 14} M86 ${74 + i * 14} L108 ${86 + i * 14}" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`).join('')}
      <circle cx="60" cy="82" r="36" fill="${color}"/><circle cx="46" cy="66" r="7" fill="rgba(255,255,255,.25)"/>
      ${eye(48, 78, 5)}${eye(72, 78, 5)}<path d="M44 98 L52 90 L60 98 L68 90 L76 98" stroke="${dark}" stroke-width="3" fill="none"/>`,
    snail: `<ellipse cx="60" cy="124" rx="42" ry="6" fill="rgba(0,0,0,.35)"/>
      <path d="M14 118 Q16 96 44 94 L96 94 Q110 94 108 112 Q106 120 92 120 L26 120 Q14 120 14 118Z" fill="${color}"/>
      <circle cx="52" cy="66" r="34" fill="${brass}"/><path d="M52 66 m-24 0 a24 24 0 1 1 24 24 a16 16 0 1 0 -16 -16 a8 8 0 1 1 8 8" stroke="${dark}" stroke-width="4" fill="none" opacity=".55"/>
      <path d="M96 94 L100 62 M108 94 L116 64" stroke="${color}" stroke-width="6" stroke-linecap="round"/>${eye(100, 58, 5)}${eye(117, 60, 5)}
      <rect x="34" y="34" width="10" height="18" rx="3" fill="#5b4632"/><path d="M39 34 q-6 -12 2 -18 q8 6 2 18" fill="rgba(230,240,240,.7)"/>`,
    moth: `<ellipse cx="60" cy="124" rx="30" ry="6" fill="rgba(0,0,0,.35)"/>
      <path d="M58 60 Q8 18 10 62 Q12 96 56 88Z" fill="${color}" opacity=".92"/><path d="M62 60 Q112 18 110 62 Q108 96 64 88Z" fill="${color}" opacity=".92"/>
      <circle cx="32" cy="58" r="9" fill="${dark}" opacity=".5"/><circle cx="88" cy="58" r="9" fill="${dark}" opacity=".5"/>
      <ellipse cx="60" cy="82" rx="15" ry="34" fill="#6b4a2f"/>${eye(54, 56, 4)}${eye(66, 56, 4)}
      <path d="M54 46 Q42 28 30 26 M66 46 Q78 28 90 26" stroke="${brass}" stroke-width="3" fill="none"/>
      <circle cx="60" cy="96" r="9" fill="#ffe9a8"/><circle cx="60" cy="96" r="15" fill="#ffe9a8" opacity=".3"/>`,
    beetle: `<ellipse cx="60" cy="124" rx="38" ry="6" fill="rgba(0,0,0,.35)"/>
      ${[0, 1, 2].map((i) => `<path d="M30 ${80 + i * 13} L8 ${96 + i * 12} M90 ${80 + i * 13} L112 ${96 + i * 12}" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>`).join('')}
      <path d="M24 118 Q18 52 60 44 Q102 52 96 118 Q60 128 24 118Z" fill="${color}"/>
      <path d="M60 46 L60 120" stroke="${dark}" stroke-width="4" opacity=".5"/>
      <circle cx="42" cy="76" r="6" fill="${dark}" opacity=".45"/><circle cx="78" cy="92" r="6" fill="${dark}" opacity=".45"/><circle cx="76" cy="66" r="5" fill="${dark}" opacity=".45"/>
      <path d="M44 46 Q34 22 18 16 M76 46 Q86 22 102 16" stroke="${brass}" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${eye(50, 56, 5)}${eye(70, 56, 5)}`,
    wasp: `<ellipse cx="60" cy="126" rx="28" ry="6" fill="rgba(0,0,0,.35)"/>
      <ellipse cx="28" cy="42" rx="26" ry="10" fill="rgba(220,240,235,.6)" transform="rotate(-30 28 42)"/>
      <ellipse cx="92" cy="42" rx="26" ry="10" fill="rgba(220,240,235,.6)" transform="rotate(30 92 42)"/>
      <path d="M60 118 L48 76 Q60 66 72 76Z" fill="${color}"/><path d="M52 92 L68 92 M55 104 L65 104" stroke="${dark}" stroke-width="5"/>
      <path d="M60 118 L60 132" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="60" cy="58" rx="19" ry="22" fill="${color}"/>${eye(52, 54, 5)}${eye(68, 54, 5)}
      <path d="M46 72 L34 92 M74 72 L86 92" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`,
    fungus: `<ellipse cx="60" cy="126" rx="38" ry="6" fill="rgba(0,0,0,.35)"/>
      <path d="M36 124 L40 74 Q60 64 80 74 L84 124Z" fill="#cfc4ae"/>
      <path d="M14 72 Q18 30 60 28 Q102 30 106 72 Q60 84 14 72Z" fill="${color}"/>
      <circle cx="40" cy="52" r="7" fill="rgba(255,255,255,.5)"/><circle cx="76" cy="44" r="9" fill="rgba(255,255,255,.5)"/><circle cx="62" cy="62" r="5" fill="rgba(255,255,255,.5)"/>
      ${eye(50, 92, 5)}${eye(70, 92, 5)}<path d="M48 108 Q60 102 72 108" stroke="${dark}" stroke-width="3" fill="none"/>
      <path d="M38 88 Q16 96 12 112 M82 88 Q104 96 108 112" stroke="#cfc4ae" stroke-width="11" fill="none" stroke-linecap="round"/>`,
    vine: `<ellipse cx="60" cy="126" rx="38" ry="6" fill="rgba(0,0,0,.35)"/>
      <path d="M60 126 Q40 96 58 76 Q76 56 56 38 Q44 26 58 12" stroke="${color}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M30 126 Q26 100 40 88 M90 126 Q94 98 78 86" stroke="${color}" stroke-width="9" fill="none" stroke-linecap="round"/>
      ${[[44, 92], [72, 64], [46, 40], [84, 96], [34, 108]].map(([x, y]) => `<path d="M${x} ${y} q14 -12 24 -4 q-8 14 -24 4Z" fill="#57b368"/>`).join('')}
      <circle cx="58" cy="16" r="13" fill="#d64570"/><path d="M48 10 L54 20 L60 8 L66 20 L70 10" stroke="#fff" stroke-width="2.5" fill="none"/>`,
    spider: `<ellipse cx="60" cy="126" rx="40" ry="6" fill="rgba(0,0,0,.35)"/>
      ${[0, 1, 2, 3].map((i) => `<path d="M38 ${70 + i * 12} L10 ${52 + i * 20} M82 ${70 + i * 12} L110 ${52 + i * 20}" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}
      <ellipse cx="60" cy="92" rx="30" ry="28" fill="${color}"/><circle cx="60" cy="58" r="19" fill="${color}"/>
      ${eye(52, 56, 4)}${eye(68, 56, 4)}${eye(46, 64, 3)}${eye(74, 64, 3)}
      <path d="M50 70 L54 80 M70 70 L66 80" stroke="#fff" stroke-width="3"/>
      <path d="M44 84 L76 104 M76 84 L44 104" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`,
    knight: `<ellipse cx="60" cy="128" rx="34" ry="6" fill="rgba(0,0,0,.35)"/>
      <rect x="46" y="98" width="11" height="28" fill="#3c5a4c"/><rect x="64" y="98" width="11" height="28" fill="#3c5a4c"/>
      <path d="M34 56 Q60 44 86 56 L90 104 Q60 114 30 104Z" fill="${color}" stroke="${brass}" stroke-width="3"/>
      ${[[44, 70], [62, 84], [76, 66], [52, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#57b368"/>`).join('')}
      <path d="M88 60 L112 40 L116 78 L92 92Z" fill="${brass}"/><path d="M96 52 L108 66" stroke="${dark}" stroke-width="3"/>
      <path d="M32 62 L14 30" stroke="#dfe8e2" stroke-width="6" stroke-linecap="round"/><path d="M24 44 L36 52" stroke="${brass}" stroke-width="5"/>
      <rect x="44" y="24" width="32" height="28" rx="8" fill="#9db8a4"/><path d="M48 38 L72 38" stroke="${dark}" stroke-width="5"/>
      <path d="M60 24 Q58 8 72 4 Q76 16 64 22" fill="#d64570"/>`,
    toad: `<ellipse cx="60" cy="126" rx="44" ry="7" fill="rgba(0,0,0,.35)"/>
      <path d="M16 122 Q12 70 60 62 Q108 70 104 122Z" fill="${color}"/>
      <rect x="44" y="30" width="32" height="38" rx="6" fill="#5b4632"/><rect x="50" y="38" width="20" height="18" fill="#ffb347"/>
      <path d="M60 30 q-4 -16 8 -22 q10 10 0 22" fill="rgba(230,240,240,.65)"/>
      ${eye(34, 76, 6)}${eye(86, 76, 6)}
      <path d="M34 104 Q60 92 86 104" stroke="${dark}" stroke-width="4" fill="none"/>
      <circle cx="42" cy="90" r="5" fill="rgba(0,0,0,.3)"/><circle cx="78" cy="90" r="5" fill="rgba(0,0,0,.3)"/>`,
    reaper: `<ellipse cx="60" cy="128" rx="32" ry="6" fill="rgba(0,0,0,.35)"/>
      <path d="M38 126 L44 54 Q60 42 76 54 L82 126 Q60 116 38 126Z" fill="${color}"/>
      <circle cx="60" cy="42" r="18" fill="#e8ddc8"/>${eye(53, 42, 4)}${eye(67, 42, 4)}
      <path d="M50 54 L70 54 M54 54 L54 60 M60 54 L60 60 M66 54 L66 60" stroke="${dark}" stroke-width="2"/>
      <path d="M84 110 L98 22" stroke="#6b4a2f" stroke-width="6" stroke-linecap="round"/>
      <path d="M98 22 Q76 6 52 16 Q78 26 96 34Z" fill="#dfe8e2"/>
      ${gear(60, 86, 11, brass)}`,
    queen: `<ellipse cx="60" cy="126" rx="36" ry="6" fill="rgba(0,0,0,.35)"/>
      <ellipse cx="24" cy="40" rx="28" ry="12" fill="rgba(255,214,232,.65)" transform="rotate(-26 24 40)"/>
      <ellipse cx="96" cy="40" rx="28" ry="12" fill="rgba(255,214,232,.65)" transform="rotate(26 96 40)"/>
      <ellipse cx="60" cy="84" rx="36" ry="42" fill="${color}"/><path d="M26 72 Q60 60 94 72 M27 94 Q60 82 93 94" stroke="${dark}" stroke-width="4" fill="none" opacity=".4"/>
      ${eye(48, 74, 6)}${eye(72, 74, 6)}<path d="M50 98 Q60 92 70 98" stroke="${dark}" stroke-width="3" fill="none"/>
      <path d="M42 34 L46 16 L56 28 L62 12 L68 28 L78 16 L80 34Z" fill="#ffc857" stroke="${brass}" stroke-width="2"/>
      <circle cx="60" cy="112" r="6" fill="#ffc857"/>`,
    colossus: `<ellipse cx="60" cy="128" rx="42" ry="7" fill="rgba(0,0,0,.4)"/>
      <rect x="34" y="96" width="18" height="30" rx="5" fill="#8a4a24"/><rect x="68" y="96" width="18" height="30" rx="5" fill="#8a4a24"/>
      <path d="M28 44 Q60 32 92 44 L96 102 Q60 112 24 102Z" fill="${color}" stroke="#6e3a1a" stroke-width="3"/>
      <path d="M28 58 L6 84 M92 58 L114 84" stroke="${color}" stroke-width="17" stroke-linecap="round"/>
      <circle cx="6" cy="88" r="11" fill="#8a4a24"/><circle cx="114" cy="88" r="11" fill="#8a4a24"/>
      <rect x="42" y="14" width="36" height="30" rx="7" fill="#b96f36"/>${eye(52, 29, 4)}${eye(68, 29, 4)}
      <path d="M48 52 L58 66 L50 80 M76 50 L68 68" stroke="rgba(0,0,0,.35)" stroke-width="3" fill="none"/>
      <path d="M44 14 q2 -12 14 -12 q-2 10 -12 12" fill="#57b368"/>`,
    widow: `<ellipse cx="60" cy="126" rx="42" ry="6" fill="rgba(0,0,0,.4)"/>
      ${[0, 1, 2, 3].map((i) => `<path d="M36 ${66 + i * 13} L6 ${44 + i * 22} M84 ${66 + i * 13} L114 ${44 + i * 22}" stroke="#241a33" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}
      <ellipse cx="60" cy="92" rx="33" ry="30" fill="${color}"/><circle cx="60" cy="54" r="20" fill="${color}"/>
      <path d="M60 76 L50 92 L60 108 L70 92Z" fill="#e4572e"/>
      ${eye(51, 52, 4)}${eye(69, 52, 4)}${eye(44, 61, 3)}${eye(76, 61, 3)}
      <path d="M48 68 L53 80 M72 68 L67 80" stroke="#fff" stroke-width="3"/>`,
    engine: `<ellipse cx="60" cy="128" rx="46" ry="7" fill="rgba(0,0,0,.45)"/>
      <path d="M26 126 Q18 84 34 62 M94 126 Q102 84 86 62" stroke="#3f5a3a" stroke-width="11" fill="none" stroke-linecap="round"/>
      <rect x="30" y="40" width="60" height="74" rx="14" fill="${color}" stroke="${brass}" stroke-width="4"/>
      ${gear(60, 82, 21, brass, 10)}<circle cx="60" cy="82" r="8" fill="#ff6b4a"/>
      ${eye(46, 54, 5)}${eye(74, 54, 5)}
      <path d="M44 66 L56 62 M76 66 L64 62" stroke="#ffe9a8" stroke-width="3"/>
      <rect x="40" y="14" width="13" height="30" rx="4" fill="#5b4632"/><rect x="67" y="14" width="13" height="30" rx="4" fill="#5b4632"/>
      <path d="M46 14 q-6 -12 2 -14 M74 14 q6 -12 -2 -14" stroke="rgba(230,240,240,.7)" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M30 70 L8 92 M90 70 L112 92" stroke="${brass}" stroke-width="9" stroke-linecap="round"/>
      <path d="M8 92 l-4 12 M8 92 l10 8 M112 92 l4 12 M112 92 l-10 8" stroke="#dfe8e2" stroke-width="4" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 120 136" class="figure" aria-hidden="true">${bodies[kind] || bodies.drone}</svg>`;
}

// ---------- shared pieces ----------
export function statusChips(status) {
  const chips = Object.entries(status)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => {
      const m = STATUS_META[k];
      return `<span class="chip ${m.good ? 'good' : 'bad'}" title="${m.label}: ${m.text.replace('N', v)}">${m.icon} ${v}</span>`;
    }).join('');
  return chips ? `<div class="chips">${chips}</div>` : '<div class="chips empty">—</div>';
}

export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const cls = ['card', `type-${def.type}`, `rarity-${def.rarity}`,
    opts.playable ? 'playable' : '', opts.dim ? 'dim' : '',
    opts.selected ? 'selected' : '', opts.small ? 'small' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-arg="${opts.arg}"` : '';
  return `<div class="${cls}"${style}${action} role="button" tabindex="-1"
      title="${esc(cardName(card))} — ${esc(cardText(card))}">
    <div class="card-cost">${cardCost(card)}</div>
    <div class="card-name">${esc(cardName(card))}</div>
    <div class="card-art">${def.icon}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${esc(cardText(card))}</div>
    <div class="card-flavor">${esc(def.flavor)}</div>
  </div>`;
}

function hpBar(hp, max, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${max}</span></div>`;
}

function hud(run, ui) {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${r.name}: ${r.text}">${r.icon}</span>`;
  }).join('') || '<span class="hud-dim">no relics yet</span>';
  const potions = run.potions.map((id, i) => id
    ? `<button class="potion ${ui.selectedPotion === i ? 'selected' : ''}" data-action="potion" data-arg="${i}" title="${POTION_BY_ID[id].name}: ${POTION_BY_ID[id].text}">${POTION_BY_ID[id].icon}</button>`
    : '<span class="potion empty" title="Empty potion slot">·</span>').join('');
  const progress = Array.from({ length: CONFIG.floors }, (_, i) =>
    `<span class="pip ${run.floor > i ? 'done' : run.floor === i + 1 ? 'now' : ''}" title="Floor ${i + 1}"></span>`).join('');
  return `<header class="hud">
    <div class="hud-brand">🌿 GLASSHOUSE<br>OF THORNS</div>
    <div class="hud-box hp">❤ <b>${run.hp}</b><small>/${run.maxHp}</small></div>
    <div class="hud-box gold">🪙 <b>${run.gold}</b></div>
    <div class="hud-box">🏯 Floor <b>${Math.max(1, run.floor)}/${CONFIG.floors}</b><div class="pips">${progress}</div></div>
    <button class="hud-box btn" data-action="deck" title="View your deck (D)">🂠 Deck <b>${run.deck.length}</b></button>
    <div class="hud-relics" title="Relics">${relics}</div>
    <div class="hud-potions" title="Potions — click to use in combat">${potions}</div>
    <div class="hud-box seed" title="Run seed">seed <b>${run.seed}</b></div>
    <button class="hud-box btn" data-action="mute" title="Toggle sound">${sound.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function deckOverlay(run) {
  const sorted = run.deck.slice().sort((a, b) => cardName(a).localeCompare(cardName(b)));
  return `<div class="overlay"><div class="panel wide">
    <h2>🂠 Your Deck — ${run.deck.length} cards</h2>
    <div class="deck-grid">${sorted.map((c) => cardHtml(c, { small: true })).join('')}</div>
    <button class="big-btn" data-action="closeDeck">Close (Esc)</button>
  </div></div>`;
}

// ---------- screens ----------
function titleScreen(ui) {
  return `<div class="screen title-screen">
    <div class="title-glass"></div>
    <div class="title-inner">
      <div class="title-figures">
        <div class="title-fig">${figure('gardener', '')}<span>You, the brass gardener</span></div>
        <div class="title-vs">⚔</div>
        <div class="title-fig">${figure('engine', '#8c2f39')}<span>The Rootbound Engine</span></div>
      </div>
      <h1>GLASSHOUSE<br><span>OF THORNS</span></h1>
      <p class="tagline">A clockwork conservatory deckbuilder. Pest-machines have seized the glasshouse —
        prune them back, floor by floor, with seed-packets, shears and watering engines.</p>
      <div class="title-cols">
        <div class="howto">
          <h3>How to play</h3>
          <p>🗺 Climb <b>8 floors</b> of branching paths: battles, elites, rests, shops, strange blooms — then the boss.</p>
          <p>⚡ Each turn: <b>3 Energy</b>, draw 5. Click a card, then click its target. Read enemy <b>intents</b> (⚔ 12) and block in time.</p>
          <p>🌵 Stack <b>Poison, Thorns, Strength</b>; win cards, relics and potions; upgrade at potting benches.</p>
          <p>⌨ Keys: <b>1–5</b> play card · <b>E</b> end turn · <b>D</b> deck · <b>M</b> map · <b>Esc</b> cancel</p>
        </div>
        <div class="title-start">
          <div class="seed-row">Run seed <b>${ui.seed}</b>
            <button class="mini-btn" data-action="newSeed">🎲 reroll</button></div>
          <button class="start-btn" data-action="start">🌱 Start the Run</button>
          <p class="title-note">37 cards · 16 pest-machines · 13 relics · 6 potions · one very smug engine.<br>
          Same seed = same map, shuffles and rewards.</p>
        </div>
      </div>
    </div>
  </div>`;
}

function mapScreen(run, ui) {
  const avail = new Set(availableNodes(run).map((n) => n.id));
  const W = 780, H = 560;
  const pos = (n) => ({ x: ((n.col + 0.5) / n.cols) * W, y: H - 44 - (n.floor - 1) * ((H - 92) / (CONFIG.floors - 1)) });
  let lines = '';
  for (const floor of run.map) for (const n of floor) {
    const a = pos(n);
    for (const nextId of n.next) {
      const target = run.map.flat().find((m) => m.id === nextId);
      const b = pos(target);
      const hot = n.id === run.currentNodeId && avail.has(nextId);
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line ${hot ? 'hot' : ''} ${n.visited && target.visited ? 'walked' : ''}"/>`;
    }
  }
  const nodes = run.map.flat().map((n) => {
    const p = pos(n);
    const meta = NODE_META[n.type];
    const state = n.id === run.currentNodeId ? 'current' : avail.has(n.id) ? 'avail' : n.visited ? 'visited' : 'locked';
    const click = state === 'avail' ? ` data-action="node" data-arg="${n.id}"` : '';
    return `<div class="map-node ${state} type-${n.type}" style="left:${p.x}px;top:${p.y}px"${click}
        title="Floor ${n.floor} — ${meta.label}: ${meta.hint}">
      <span class="node-icon">${n.visited && state !== 'current' ? '✓' : meta.icon}</span>
      <span class="node-label">${meta.label}</span></div>`;
  }).join('');
  const deckList = run.deck.slice()
    .sort((a, b) => cardName(a).localeCompare(cardName(b)))
    .map((c) => `<div class="deck-row"><span class="cost-dot">${cardCost(c)}</span>
      <span style="color:${RARITY_COLORS[cardDef(c).rarity]}">${esc(cardName(c))}</span>
      <small>${cardDef(c).type}</small></div>`).join('');
  const relicList = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-row" title="${r.text}">${r.icon} <b>${r.name}</b><small>${r.text}</small></div>`;
  }).join('') || '<div class="hud-dim">Win an elite fight to claim a relic.</div>';
  return `<div class="screen map-screen">
    <div class="map-main">
      <h2>🗺 The Conservatory — choose your path ${run.floor ? `(floor ${run.floor} cleared)` : ''}</h2>
      <div class="map-board" style="width:${W}px;height:${H}px">
        <svg class="map-lines" width="${W}" height="${H}">${lines}</svg>${nodes}
        <div class="map-floor-labels">${Array.from({ length: CONFIG.floors }, (_, i) =>
          `<span style="top:${H - 44 - i * ((H - 92) / (CONFIG.floors - 1)) - 9}px">F${i + 1}</span>`).join('')}</div>
      </div>
      <div class="map-legend">${Object.values(NODE_META).map((m) => `<span>${m.icon} ${m.label}</span>`).join('')}</div>
    </div>
    <aside class="map-side">
      <h3>🂠 Deck (${run.deck.length})</h3><div class="deck-list">${deckList}</div>
      <h3>🏺 Relics (${run.relics.length})</h3>${relicList}
      <h3>🧪 Potions</h3><div>${run.potions.map((id) => id ? `${POTION_BY_ID[id].icon} ${POTION_BY_ID[id].name}` : '· empty slot').join('<br>')}</div>
    </aside>
  </div>`;
}

function floatersHtml(combat, side, idx) {
  return combat.floaters.filter((f) => f.side === side && f.idx === idx)
    .map((f, i) => `<span class="floater ${f.cls}" style="animation-delay:${i * 0.12}s;left:${38 + i * 14}%">${f.text}</span>`).join('');
}

function combatScreen(run, ui, overlay = '') {
  const c = run.combat;
  const banner = c.nodeType === 'boss' ? '⚙ THE ROOTBOUND ENGINE ⚙'
    : c.nodeType === 'elite' ? '♛ ELITE PEST ♛' : `Floor ${run.floor} — Pest Battle`;
  const enemies = c.enemies.map((e, i) => {
    const intent = e.hp > 0 ? intentOf(run, e) : null;
    const targetable = (ui.selected !== null || ui.selectedPotion !== null) && e.hp > 0;
    const hit = c.lastHit && c.lastHit.side === 'enemy' && c.lastHit.idx === i && Date.now() - c.lastHit.at < 600;
    return `<div class="enemy tier-${e.tier} ${e.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''} ${hit ? 'shake' : ''}"
        data-action="enemy" data-arg="${i}" title="${e.name}${intent ? ` — intends ${intent.icon} ${intent.label}` : ''}">
      ${intent ? `<div class="intent ${intent.kind}">${intent.icon} ${intent.label}</div>` : '<div class="intent gone">✿ composted</div>'}
      <div class="enemy-fig">${figure(e.kind, e.color)}${floatersHtml(c, 'enemy', i)}</div>
      <div class="enemy-name">${e.name}</div>
      ${hpBar(e.hp, e.maxHp, 'enemy-hp')}
      <div class="block-row">${e.block > 0 ? `<span class="block-badge">🛡 ${e.block}</span>` : ''}${statusChips(e.status)}</div>
    </div>`;
  }).join('');
  const hand = c.hand.map((card, i) => {
    const playable = !c.result && cardCost(card) <= c.energy;
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 4;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(card, {
      playable, dim: !playable, selected: ui.selected === i,
      action: 'card', arg: i,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${ui.selected === i ? 30 : i + 1}`,
    });
  }).join('');
  const logLines = c.log.slice(-9).map((l) => `<div>${esc(l)}</div>`).join('');
  const hint = ui.selected !== null ? '🎯 Now click an enemy target (Esc to cancel)'
    : ui.selectedPotion !== null ? '🧪 Now click an enemy target (Esc to cancel)'
    : 'Click a glowing card to play it · E ends turn';
  return `<div class="screen combat-screen">
    <div class="combat-banner">${banner} <span>· turn ${c.turn}</span></div>
    <div class="battlefield">
      <div class="player-zone ${c.lastHit && c.lastHit.side === 'player' && Date.now() - c.lastHit.at < 600 ? 'shake' : ''}">
        <div class="player-fig">${figure('gardener', '')}${floatersHtml(c, 'player', 0)}</div>
        <div class="enemy-name">Brass Gardener</div>
        ${hpBar(run.hp, run.maxHp)}
        <div class="block-row">${c.pBlock > 0 ? `<span class="block-badge">🛡 ${c.pBlock}</span>` : ''}${statusChips(c.pStatus)}</div>
      </div>
      <div class="enemies">${enemies}</div>
      <aside class="combat-log"><h4>📜 Combat Log</h4>${logLines}</aside>
    </div>
    <div class="combat-bottom">
      <div class="piles">
        <div class="energy-orb" title="Energy">${c.energy}<small>/${c.maxEnergy}</small></div>
        <div class="pile" title="Draw pile">🂠<b>${c.drawPile.length}</b><small>draw</small></div>
        <div class="pile" title="Discard pile">♻<b>${c.discard.length}</b><small>discard</small></div>
        <div class="pile" title="Exhaust pile">🔥<b>${c.exhaust.length}</b><small>exhaust</small></div>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="turn-box">
        <div class="hint">${hint}</div>
        <button class="end-turn" data-action="endTurn" ${c.result ? 'disabled' : ''}>End Turn ⏭<small>E</small></button>
      </div>
    </div>
    ${overlay}
  </div>`;
}

function rewardScreen(run, ui) {
  const r = ui.reward;
  const cards = r.cards.map((id, i) => `
    <div class="reward-card">${cardHtml({ uid: -i, id, upgraded: false }, { action: 'rewardCard', arg: i, playable: true })}</div>`).join('');
  const extras = [
    `🪙 +${r.gold} gold`,
    r.healed ? `🍵 Compost Tea healed ${r.healed}` : '',
    r.relic ? `${RELIC_BY_ID[r.relic].icon} Relic: <b>${RELIC_BY_ID[r.relic].name}</b> — ${RELIC_BY_ID[r.relic].text}` : '',
    r.potion ? `${POTION_BY_ID[r.potion].icon} Potion: <b>${POTION_BY_ID[r.potion].name}</b>` : '',
  ].filter(Boolean).join(' &nbsp;·&nbsp; ');
  const overlay = `<div class="overlay"><div class="panel reward-panel">
    <h2>✿ Victory! Choose a card</h2>
    <div class="reward-extras">${extras}</div>
    <div class="reward-cards">${cards}</div>
    <button class="big-btn ghost" data-action="skipReward">Skip card →</button>
  </div></div>`;
  return combatScreen(run, ui, overlay);
}

function restScreen(run) {
  return `<div class="screen center-screen"><div class="panel">
    <div class="screen-icon">✿</div><h2>Potting Bench</h2>
    <p class="flavor">Warm soil, sharp tools, a moment to breathe. The glasshouse ticks softly around you.</p>
    <div class="choice-row">
      <button class="choice" data-action="restHeal"><span>❤ Rest &amp; Repair</span>
        <small>Heal ${restHealAmount(run)} HP (35% of max). Now ${run.hp}/${run.maxHp}.</small></button>
      <button class="choice" data-action="restUpgrade"><span>🔨 Graft &amp; Sharpen</span>
        <small>Upgrade a card in your deck permanently.</small></button>
    </div>
    <button class="big-btn ghost" data-action="leave">Leave without resting →</button>
  </div></div>`;
}

function pickCardScreen(run, ui) {
  const upgrading = ui.screen === 'upgrade';
  const pool = upgrading ? run.deck.filter((c) => !c.upgraded) : run.deck;
  return `<div class="screen center-screen"><div class="panel wide">
    <h2>${upgrading ? '🔨 Choose a card to upgrade' : '🗑 Choose a card to remove'}</h2>
    <div class="deck-grid pick">${pool.map((c) =>
      cardHtml(c, { small: true, playable: true, action: upgrading ? 'upgradeCard' : 'removeCard', arg: c.uid })).join('')}
    </div>
    <button class="big-btn ghost" data-action="leave">${upgrading ? 'Skip upgrade →' : '← Back to shop'}</button>
  </div></div>`;
}

function shopScreen(run, ui) {
  const s = ui.shop;
  const cardSlots = s.cards.map((slot, i) => `<div class="shop-slot">
      ${cardHtml({ uid: -100 - i, id: slot.id, upgraded: false }, { playable: !slot.sold && run.gold >= slot.price, dim: slot.sold })}
      <button class="price-btn" data-action="shopCard" data-arg="${i}" ${slot.sold || run.gold < slot.price ? 'disabled' : ''}>
        ${slot.sold ? 'SOLD' : `🪙 ${slot.price}`}</button></div>`).join('');
  const potionSlots = s.potions.map((slot, i) => {
    const p = POTION_BY_ID[slot.id];
    return `<div class="shop-item"><span class="shop-icon">${p.icon}</span>
      <div><b>${p.name}</b><small>${p.text}</small></div>
      <button class="price-btn" data-action="shopPotion" data-arg="${i}" ${slot.sold || run.gold < slot.price ? 'disabled' : ''}>
      ${slot.sold ? 'SOLD' : `🪙 ${slot.price}`}</button></div>`;
  }).join('');
  const relicSlot = s.relic ? (() => {
    const r = RELIC_BY_ID[s.relic.id];
    return `<div class="shop-item relic-item"><span class="shop-icon">${r.icon}</span>
      <div><b>${r.name}</b><small>${r.text}</small></div>
      <button class="price-btn" data-action="shopRelic" ${s.relic.sold || run.gold < s.relic.price ? 'disabled' : ''}>
      ${s.relic.sold ? 'SOLD' : `🪙 ${s.relic.price}`}</button></div>`;
  })() : '<div class="shop-item">Relic shelf empty — you own them all!</div>';
  return `<div class="screen shop-screen">
    <h2>⚖ The Seed Merchant <span class="gold-note">— you have 🪙 ${run.gold}</span></h2>
    <p class="flavor">"Finest packets this side of the equator, gardener. No refunds, no wilting."</p>
    <div class="shop-cards">${cardSlots}</div>
    <div class="shop-row">${relicSlot}${potionSlots}
      <div class="shop-item"><span class="shop-icon">🗑</span>
        <div><b>Compost a Card</b><small>Remove one card from your deck.</small></div>
        <button class="price-btn" data-action="shopRemove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>
        ${s.removed ? 'DONE' : `🪙 ${s.removePrice}`}</button></div>
    </div>
    ${ui.message ? `<div class="message">${esc(ui.message)}</div>` : ''}
    <button class="big-btn" data-action="leave">Leave shop →</button>
  </div>`;
}

function eventScreen(run, ui) {
  const ev = ui.event;
  const body = ui.eventOutcome
    ? `<p class="event-outcome">${esc(ui.eventOutcome)}</p>
       <button class="big-btn" data-action="leave">Continue →</button>`
    : `<div class="choice-col">${ev.choices.map((ch, i) =>
        `<button class="choice" data-action="eventChoice" data-arg="${i}">
          <span>${esc(ch.label)}</span><small>${esc(ch.hint)}</small></button>`).join('')}</div>`;
  return `<div class="screen center-screen"><div class="panel">
    <div class="screen-icon">${ev.icon}</div><h2>${esc(ev.title)}</h2>
    <p class="flavor">${esc(ev.text)}</p>${body}
  </div></div>`;
}

function endScreen(run, ui) {
  const won = run.over === 'win';
  const mins = Math.floor(runElapsedSeconds(run) / 60);
  const secs = runElapsedSeconds(run) % 60;
  const stats = [
    ['🏯 Floors reached', `${run.floor} / ${CONFIG.floors}`],
    ['⚔ Battles won', run.stats.battlesWon],
    ['♛ Elites felled', run.stats.elitesWon],
    ['🂠 Final deck', `${run.deck.length} cards`],
    ['🏺 Relics', run.relics.length],
    ['🪙 Gold earned', run.stats.goldEarned],
    ['💥 Damage dealt', run.stats.damageDealt],
    ['🩹 Damage taken', run.stats.damageTaken],
    ['⏱ Time', `${mins}:${String(secs).padStart(2, '0')}`],
    ['🌱 Seed', run.seed],
  ].map(([k, v]) => `<div class="stat"><span>${k}</span><b>${v}</b></div>`).join('');
  return `<div class="screen center-screen"><div class="panel end-panel">
    <div class="end-fig">${figure(won ? 'gardener' : 'engine', '#8c2f39')}</div>
    <h2>${won ? '🌺 THE GLASSHOUSE BLOOMS AGAIN!' : '💀 THE GARDENER WINDS DOWN'}</h2>
    <p class="flavor">${won
      ? 'The Rootbound Engine shudders, sighs steam, and becomes a very ornate planter. Every pane of glass sings.'
      : `On floor ${run.floor}, the pests overrun the last bed. But seeds remember. Plant another run.`}</p>
    <div class="score">SCORE <b>${runScore(run).toLocaleString()}</b></div>
    <div class="stats-grid">${stats}</div>
    <div class="choice-row">
      <button class="big-btn" data-action="restart">🌱 New Run (new seed)</button>
      <button class="big-btn ghost" data-action="restartSame">↻ Retry seed ${run.seed}</button>
      <button class="big-btn ghost" data-action="title">Title</button>
    </div>
  </div></div>`;
}

export function renderApp(run, ui) {
  if (ui.screen === 'title') return titleScreen(ui);
  let body;
  switch (ui.screen) {
    case 'map': body = mapScreen(run, ui); break;
    case 'combat': body = combatScreen(run, ui); break;
    case 'reward': body = rewardScreen(run, ui); break;
    case 'rest': body = restScreen(run); break;
    case 'shop': body = shopScreen(run, ui); break;
    case 'event': body = eventScreen(run, ui); break;
    case 'upgrade': case 'remove': body = pickCardScreen(run, ui); break;
    case 'win': case 'death': body = endScreen(run, ui); break;
    default: body = mapScreen(run, ui);
  }
  const toast = ui.message && ui.screen !== 'shop'
    ? `<div class="toast">${esc(ui.message)}</div>` : '';
  return `${hud(run, ui)}<main class="stage">${body}</main>${toast}${ui.deckOpen ? deckOverlay(run) : ''}`;
}
