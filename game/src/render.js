// render.js — DOM presentation for INKBOUND RONIN. Pure string builders:
// main.js owns state and events, this file owns how every screen looks.
import { CARD_BY_ID, cardCost, cardName, cardText } from './cards.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics.js';
import { STANCES, activeStance, intentText, enemyMove, availableNodes, nodeById } from './engine.js';
import { backdropSVG, cardArtSVG, roninSVG, yokaiSVG } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (ch) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
let artUid = 0;

export function cardHTML(card, opts = {}) {
  const def = CARD_BY_ID[card.id];
  const stance = STANCES[def.stance];
  const cls = ['card', `rarity-${def.rarity}`, `type-${def.type}`,
    opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : '',
    opts.big ? 'big' : '', opts.small ? 'small' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const act = opts.act ? ` data-act="${opts.act}" data-arg="${opts.arg ?? ''}"` : '';
  return `<div class="${cls}"${style}${act} title="${esc(cardText(def, card.up))}">
    <div class="card-cost">${cardCost(def, card.up)}</div>
    <div class="card-name">${esc(cardName(def, card.up))}</div>
    <div class="card-art">${cardArtSVG(def, ++artUid)}</div>
    <div class="card-ribbon"><span>${def.type.toUpperCase()}</span>
      <span class="stance-tag" style="background:${stance.color}">${stance.kanji} ${stance.name}</span></div>
    <div class="card-text">${esc(cardText(def, card.up))}</div>
    <div class="card-seal">${stance.kanji}</div>
  </div>`;
}

export function topBarHTML(run, extra = '') {
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}</span>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTION_BY_ID[id];
    return `<button class="potion-chip" data-act="potion" data-arg="${i}"
      title="${esc(p.name)} — ${esc(p.text)}" style="--pc:${p.color}">${p.glyph}</button>`;
  }).join('');
  const floor = run.pos ? nodeById(run, run.pos).floor + 1 : 1;
  return `<div class="topbar">
    <div class="tb-title">INKBOUND <span>RONIN</span></div>
    <div class="tb-hp"><span class="tb-heart">♥</span>
      <div class="hp-track"><div class="hp-fill" style="width:${hpPct}%"></div>
      <span>${run.hp} / ${run.maxHp}</span></div></div>
    <div class="tb-item gold">◉ ${run.gold}</div>
    <div class="tb-item">Floor ${floor} / 8</div>
    <div class="tb-item dim">Seed ${esc(run.seed)}</div>
    <div class="tb-relics">${relics}</div>
    <div class="tb-potions">${potions}</div>
    ${extra}
    <button class="tb-btn" data-act="deck">Deck (${run.deck.length})</button>
    <button class="tb-btn" data-act="help">?</button>
  </div>`;
}

function statusChips(list) {
  return list.filter(([, v]) => v).map(([label, v, cls]) =>
    `<span class="status ${cls || ''}">${label} ${v}</span>`).join('');
}

export function stanceWheelHTML(c) {
  // Compact horizontal strip across the top of the scene: wheel, the live
  // bonus in one breath, then the three pip tracks side by side — the
  // print stays visible instead of hiding behind a cream billboard.
  const active = activeStance(c);
  const cols = ['flow', 'stone', 'storm'].map((key) => {
    const s = STANCES[key];
    const pips = Array.from({ length: 6 }, (_, i) =>
      `<span class="pip ${i < c.stance[key] ? 'on' : ''}" style="--sc:${s.color}"></span>`).join('');
    return `<div class="stance-col ${active === key ? 'active' : ''}">
      <span class="stance-col-head"><span class="stance-kanji" style="background:${s.color}">${s.kanji}</span>
      <span class="stance-name">${s.name}</span></span><span class="pips">${pips}</span></div>`;
  }).join('');
  const center = active ? STANCES[active] : null;
  return `<div class="stance-panel" title="Playing cards feeds their stance. The leading stance (2+ pips) grants its bonus.">
    <div class="stance-wheel ${active ? 'lit' : ''}" style="--sc:${center ? center.color : '#8a7a5e'}">
      <span>${center ? center.kanji : '無'}</span></div>
    <div class="stance-head"><div class="stance-title">STANCE${center ? ` · ${center.name}` : ''}</div>
    <div class="stance-bonus">${center ? center.bonus : 'Play cards to take a stance (2+ pips).'}</div></div>
    <div class="stance-cols">${cols}</div></div>`;
}

function floatersHTML(c, target) {
  return c.floaters.filter((f) => f.target === target)
    .map((f, i) => `<div class="floater ${f.kind}" style="left:${24 + i * 27}%;top:${7 + i * 12}%">${esc(f.text)}</div>`)
    .join('');
}

export function combatHTML(run, c, ui) {
  const enemies = c.enemies.map((e, i) => {
    const pct = Math.max(0, (e.hp / e.maxHp) * 100);
    const move = enemyMove(c, e);
    return `<div class="enemy ${e.dead ? 'dead' : ''} ${e.tier === 'boss' ? 'boss' : ''} ${ui.selectedCard !== null && !e.dead ? 'targetable' : ''}"
        data-act="enemy" data-arg="${i}">
      ${e.dead ? '' : `<div class="intent ${move.k}" title="Exact intent">${intentText(c, e)}</div>`}
      <div class="figure">${yokaiSVG(e, e.phase)}${floatersHTML(c, e)}</div>
      <div class="enemy-name">${esc(e.name)}${e.phase === 2 ? ' · PHASE 2' : ''}</div>
      <div class="hp-track enemy-hp"><div class="hp-fill" style="width:${pct}%"></div>
        <span>${e.hp} / ${e.maxHp}${e.block ? ` · ⛨${e.block}` : ''}</span></div>
      <div class="status-row">${statusChips([
        ['Bleed', e.bleed, 'bleed'], ['Weak', e.weak, 'weak'],
        ['Vuln', e.vuln, 'vuln'], ['Str', e.str, 'str'],
      ])}</div>
    </div>`;
  }).join('');
  const hand = c.hand.map((card, i) => {
    const def = CARD_BY_ID[card.id];
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 2.5;
    const lift = Math.abs(i - mid) * 3;
    return cardHTML(card, {
      act: 'card', arg: i, selected: ui.selectedCard === i,
      unplayable: cardCost(def, card.up) > c.energy,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}`,
    });
  }).join('');
  const log = c.log.slice(-4).map((l) => `<div>${esc(l)}</div>`).join('');
  return `${backdropSVG(c.type === 'boss')}
  ${topBarHTML(run)}
  <div class="combat-scene">
    <div class="ronin-wrap">
      <div class="figure ronin">${roninSVG()}${floatersHTML(c, 'player')}</div>
      <div class="status-row">${statusChips([
        ['⛨ Block', c.block, 'block'], ['Str', c.str, 'str'],
        ['Thorns', c.thorns + (activeStance(c) === 'stone' ? 2 : 0), 'thorns'],
        ['Regen', c.regen, 'regen'], ['Weak', c.weak, 'weak'], ['Vuln', c.vuln, 'vuln'],
      ])}</div>
    </div>
    ${stanceWheelHTML(c)}
    <div class="enemies">${enemies}</div>
    <div class="combat-log">${log}</div>
    ${ui.selectedCard !== null ? '<div class="target-hint">Choose a target — click a yokai (Esc to cancel)</div>' : ''}
  </div>
  <div class="hand-zone">
    <div class="pile draw-pile" title="Draw pile">Draw<span>${c.drawPile.length}</span></div>
    <div class="energy-orb" title="Energy"><span>${c.energy}</span><small>/ ${c.maxEnergy}</small></div>
    <div class="hand">${hand}</div>
    <button class="end-turn" data-act="end-turn">END<br>TURN</button>
    <div class="pile discard-pile" title="Discard pile">Discard<span>${c.discard.length}</span></div>
  </div>`;
}

const NODE_META = {
  battle: ['戦', 'Battle', '#2b3a55'], elite: ['鬼', 'Elite', '#8c2b22'],
  rest: ['休', 'Rest', '#2e6f5e'], shop: ['店', 'Shop', '#b8862e'],
  event: ['？', 'Event', '#6b4a8c'], treasure: ['宝', 'Treasure', '#c0392b'],
  boss: ['月', 'THE PAPER MOON ONI', '#a02c22'],
};
export function mapHTML(run, heading = 'The Paper-Moon Road') {
  const avail = new Set(availableNodes(run).map((n) => n.id));
  const W = 1120, H = 560;
  const pos = (n) => {
    const floorNodes = run.map[n.floor];
    const x = 90 + n.floor * ((W - 180) / 7);
    const y = floorNodes.length === 1 ? H / 2
      : 70 + n.col * ((H - 140) / (floorNodes.length - 1));
    return [x, y];
  };
  let lines = '';
  for (const floor of run.map) for (const n of floor) {
    for (const linkId of n.links) {
      const m = nodeById(run, linkId);
      const [x1, y1] = pos(n), [x2, y2] = pos(m);
      const onPath = run.path.includes(n.id) && run.path.includes(m.id);
      lines += `<path d="M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 - 14} ${x2} ${y2}"
        class="map-line ${onPath ? 'walked' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const floor of run.map) for (const n of floor) {
    const [x, y] = pos(n);
    const [kanji, label, color] = NODE_META[n.type];
    const state = run.pos === n.id ? 'current' : n.visited ? 'visited'
      : avail.has(n.id) ? 'available' : 'locked';
    nodes += `<div class="map-node ${state} ${n.type === 'boss' ? 'boss-node' : ''}"
      style="left:${x}px;top:${y}px;--nc:${color}"
      ${state === 'available' ? `data-act="node" data-arg="${n.id}"` : ''}
      title="${label} — floor ${n.floor + 1}">
      <span class="node-kanji">${kanji}</span><span class="node-label">${label}</span>
      ${state === 'current' ? '<span class="node-here">▼ YOU</span>' : ''}
    </div>`;
  }
  return `${backdropSVG(false)}${topBarHTML(run)}
  <div class="screen map-screen">
    <h2 class="brush-title">${esc(heading)}</h2>
    <p class="screen-sub">Eight floors to the paper moon. Choose the next step of the print.</p>
    <div class="map-board" style="width:${W}px;height:${H}px">
      <svg class="map-lines" viewBox="0 0 ${W} ${H}">${lines}</svg>${nodes}
    </div>
  </div>`;
}

export function rewardHTML(run, c) {
  const r = c.reward;
  const cards = r.cards.map((card, i) =>
    cardHTML(card, { act: 'reward-card', arg: i, big: true })).join('');
  const extras = [
    `<span class="reward-chip">◉ +${r.gold} gold</span>`,
    r.relic ? `<span class="reward-chip" title="${esc(RELIC_BY_ID[r.relic].text)}">${RELIC_BY_ID[r.relic].glyph} ${esc(RELIC_BY_ID[r.relic].name)}</span>` : '',
    r.potion ? `<span class="reward-chip">${POTION_BY_ID[r.potion].glyph} ${esc(POTION_BY_ID[r.potion].name)}</span>` : '',
  ].join('');
  return `${backdropSVG(false)}${topBarHTML(run)}
  <div class="screen center-screen">
    <h2 class="brush-title">The Ink Settles</h2>
    <div class="reward-row">${extras}</div>
    <p class="screen-sub">Take one card for the road — or walk on light.</p>
    <div class="big-cards">${cards}</div>
    <button class="big-btn ghost" data-act="reward-skip">Skip card → map</button>
  </div>`;
}

export function shopHTML(run, stock, ui) {
  const cards = stock.cards.map((card, i) => `
    <div class="shop-slot">${cardHTML(card, { act: 'shop-card', arg: i })}
    <div class="price ${run.gold < card.price ? 'cant' : ''}">◉ ${card.price}</div></div>`).join('');
  const relics = stock.relics.map((r, i) => {
    const def = RELIC_BY_ID[r.id];
    return `<button class="shop-item" data-act="shop-relic" data-arg="${i}" ${run.gold < r.price ? 'disabled' : ''}>
      <span class="shop-glyph">${def.glyph}</span><b>${esc(def.name)}</b>
      <small>${esc(def.text)}</small><span class="price">◉ ${r.price}</span></button>`;
  }).join('');
  const potions = stock.potions.map((p, i) => {
    const def = POTION_BY_ID[p.id];
    return `<button class="shop-item" data-act="shop-potion" data-arg="${i}" ${run.gold < p.price ? 'disabled' : ''}>
      <span class="shop-glyph" style="color:${def.color}">${def.glyph}</span><b>${esc(def.name)}</b>
      <small>${esc(def.text)}</small><span class="price">◉ ${p.price}</span></button>`;
  }).join('');
  return `${backdropSVG(false)}${topBarHTML(run)}
  <div class="screen shop-screen">
    <h2 class="brush-title">The Tanuki's Stall</h2>
    <p class="screen-sub">"No refunds. The moon is my witness."</p>
    <div class="shop-cards">${cards}</div>
    <div class="shop-side">${relics}${potions}
      <button class="shop-item removal" data-act="shop-removal" ${run.gold < stock.removalPrice ? 'disabled' : ''}>
        <span class="shop-glyph">✂</span><b>Forget a card</b>
        <small>Remove one card from your deck.</small>
        <span class="price">◉ ${stock.removalPrice}</span></button>
    </div>
    <button class="big-btn" data-act="to-map">Leave the stall →</button>
  </div>`;
}

export function restHTML(run, healAmt) {
  return `${backdropSVG(false)}${topBarHTML(run)}
  <div class="screen center-screen">
    <h2 class="brush-title">A Pine, A Fire, A Breath</h2>
    <p class="screen-sub">The yokai keep their distance from firelight. Choose one.</p>
    <div class="choice-row">
      <button class="choice-card" data-act="rest-heal">
        <span class="choice-kanji">休</span><b>Rest</b>
        <small>Heal ${healAmt} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)}).</small></button>
      <button class="choice-card" data-act="rest-upgrade">
        <span class="choice-kanji">鍛</span><b>Sharpen</b>
        <small>Upgrade a card in your deck to its + form.</small></button>
    </div>
  </div>`;
}

export function eventHTML(run, event, result) {
  const choices = event.choices.map((ch, i) => `
    <button class="choice-card wide" data-act="event-choice" data-arg="${i}" ${result ? 'disabled' : ''}>
      <b>${esc(ch.label)}</b><small>${esc(ch.detail)}</small></button>`).join('');
  return `${backdropSVG(false)}${topBarHTML(run)}
  <div class="screen center-screen">
    <h2 class="brush-title">${esc(event.name)}</h2>
    <div class="event-print">${cardArtSVG({ id: event.id, motif: event.motif, pal: 2 }, ++artUid)}</div>
    <p class="event-text">${esc(event.text)}</p>
    ${result
      ? `<div class="event-result">${result.map(esc).join(' · ') || 'The road goes on.'}</div>
         <button class="big-btn" data-act="to-map">Walk on →</button>`
      : `<div class="choice-row column">${choices}</div>`}
  </div>`;
}

export function treasureHTML(run, reward) {
  return `${backdropSVG(false)}${topBarHTML(run)}
  <div class="screen center-screen">
    <h2 class="brush-title">A Buried Print Box</h2>
    <div class="event-print">${cardArtSVG({ id: 'treasure', motif: 'torii', pal: 0 }, ++artUid)}</div>
    <p class="event-text">Under the shrine stones: ◉ ${reward.gold} gold${
      reward.relic ? ` and the <b>${esc(RELIC_BY_ID[reward.relic].name)}</b> — ${esc(RELIC_BY_ID[reward.relic].text)}` : ''}.</p>
    <button class="big-btn" data-act="to-map">Take it and walk →</button>
  </div>`;
}

export function deckOverlayHTML(run, ui) {
  const sorted = run.deck.map((card, i) => ({ card, i }))
    .sort((a, b) => CARD_BY_ID[a.card.id].name.localeCompare(CARD_BY_ID[b.card.id].name));
  const cards = sorted.map(({ card, i }) => cardHTML(card, {
    small: true,
    act: ui.deckPick ? 'deck-pick' : null, arg: i,
    unplayable: ui.deckPick === 'upgrade' && card.up,
  })).join('');
  const title = ui.deckPick === 'upgrade' ? 'Choose a card to upgrade'
    : ui.deckPick === 'remove' ? 'Choose a card to forget' : `Your Deck (${run.deck.length})`;
  return `<div class="overlay"><div class="overlay-panel">
    <div class="overlay-head"><h3>${title}</h3>
    ${ui.deckPick ? '' : '<button class="tb-btn" data-act="close-overlay">Close ✕</button>'}</div>
    <div class="deck-grid">${cards}</div></div></div>`;
}

export function helpOverlayHTML() {
  return `<div class="overlay"><div class="overlay-panel help-panel">
    <div class="overlay-head"><h3>How to walk the road</h3>
    <button class="tb-btn" data-act="close-overlay">Close ✕</button></div>
    <div class="help-body">
      <p><b>Goal.</b> Climb 8 floors of the paper-moon road and slay
      <b>THE PAPER MOON ONI</b>. Death ends the print; the seed decides the road.</p>
      <p><b>Combat.</b> 3 Energy a turn, draw 5. Enemy intent badges show the
      <b>exact</b> damage coming after Weak / Vulnerable. Block absorbs, then fades.</p>
      <p><b>Stances 流・岩・嵐.</b> Every card feeds FLOW, STONE or STORM.
      The leading stance at 2+ pips grants its bonus: FLOW draws +1,
      STONE gives +5 Block & +2 Thorns, STORM makes attacks hit +2.
      Build a stance, then defend it — or pivot when the fight turns.</p>
      <p><b>Bleed</b> ticks at the start of the enemy turn, ignoring Block.
      <b>Weak</b> −25% damage dealt, <b>Vulnerable</b> +50% damage taken.</p>
      <p><b>The road.</b> Battles pay gold and a card choice; elites pay a relic.
      Rest to heal or upgrade, shop to buy or forget a card, and mind the events —
      the fox wedding is rarely free.</p>
      <p><b>Keys.</b> 1–9 play a card / pick a target, E end turn, D deck, M map, Esc cancel.</p>
    </div></div></div>`;
}

export function titleHTML(ui) {
  return `${backdropSVG(false)}
  <div class="title-screen">
    <div class="title-figures">
      <div class="title-ronin">${roninSVG()}</div>
      <div class="title-boss">${yokaiSVG({ kind: 'boss', body: '#a02c22', accent: '#f6e7c8', name: 'THE PAPER MOON ONI', defId: 'papermoon' }, 1)}</div>
    </div>
    <div class="title-block">
      <div class="title-kicker">A WOODBLOCK DECKBUILDER</div>
      <h1 class="game-title">INKBOUND<br>RONIN</h1>
      <p class="title-sub">Eight floors of yokai between you and the paper moon.
      54 illustrated cards, three stances, one sword.</p>
      <div class="title-controls">
        <label>Seed <input id="seed-input" value="${esc(ui.seed)}" maxlength="24"></label>
        <label>Ink <select id="diff-select">
          ${['Pale Ink', 'Deep Ink', 'Blood Ink', 'Black Ink'].map((n, i) =>
            `<option value="${i}" ${ui.difficulty === i ? 'selected' : ''}>${n}</option>`).join('')}
        </select></label>
        <button class="big-btn start-btn" data-act="start">Draw the sword →</button>
        <button class="big-btn ghost" data-act="daily">Daily road</button>
        <button class="big-btn ghost" data-act="help">How to play</button>
      </div>
      <div class="title-stances">
        ${Object.values(STANCES).map((s) =>
          `<span class="title-stance" style="--sc:${s.color}"><b>${s.kanji} ${s.name}</b> ${s.bonus}</span>`).join('')}
      </div>
    </div>
    <div class="title-strip">墨 縛 浪 人</div>
  </div>`;
}

export function endHTML(run) {
  const s = run.stats;
  return `${backdropSVG(!run.won)}${topBarHTML(run)}
  <div class="screen center-screen">
    <h2 class="brush-title huge">${run.won ? 'The Moon Is Paper Again' : 'The Print Ends'}</h2>
    <p class="event-text">${run.won
      ? 'The oni folds along a crease it never knew it had. Dawn, unprinted and real, comes up over the road.'
      : 'Somewhere a printmaker sets down the brush. The road keeps your footprints for the next ronin.'}</p>
    <div class="stats-row">
      <span><b>${s.kills}</b> yokai slain</span>
      <span><b>${s.elites}</b> elites</span>
      <span><b>${s.turns}</b> turns</span>
      <span><b>${s.cardsPlayed}</b> cards played</span>
      <span><b>${run.deck.length}</b> cards in deck</span>
      <span><b>${run.relics.length}</b> relics</span>
      <span>Seed <b>${esc(run.seed)}</b></span>
    </div>
    <button class="big-btn" data-act="again">Walk it again →</button>
  </div>`;
}
