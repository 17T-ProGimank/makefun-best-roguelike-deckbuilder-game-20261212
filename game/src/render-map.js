// render-map.js — the branching glasshouse map: rooms as brass discs
// on vine paths, the road taken lit gold, the Thorn Engine at the top.
import { NODE_INFO, availableNodes, nodeById } from './map-gen.js';
import { RELIC_BY_ID } from './relics-data.js';
import { esc } from './render-hud.js';

export function mapHTML(state, interactive = true) {
  const avail = interactive ? availableNodes(state.map, state.currentNodeId) : [];
  const availIds = new Set(avail.map(n => n.id));
  const visitedIds = new Set(state.map.nodes.filter(n => n.visited).map(n => n.id));
  let edges = '';
  for (const node of state.map.nodes) {
    for (const nextId of node.next) {
      const up = nodeById(state.map, nextId);
      const taken = visitedIds.has(node.id) && (visitedIds.has(nextId) || state.currentNodeId === node.id && availIds.has(nextId));
      const open = state.currentNodeId === node.id && availIds.has(nextId)
        || (!state.currentNodeId && node.row === 0);
      edges += `<path d="M${node.x * 1000} ${node.y * 720} Q${(node.x + up.x) * 500} ${(node.y + up.y) * 360 - 26} ${up.x * 1000} ${up.y * 720}"
        stroke="${taken ? '#ffd76a' : open ? '#a8ffc9' : 'rgba(185,216,200,0.34)'}"
        stroke-width="${taken || open ? 5 : 3}" stroke-dasharray="${taken ? 'none' : '2 9'}"
        stroke-linecap="round" fill="none"/>`;
    }
  }
  const nodes = state.map.nodes.map(node => {
    const info = NODE_INFO[node.type];
    const cls = ['map-node'];
    if (node.type === 'boss') cls.push('boss-node');
    if (availIds.has(node.id)) cls.push('avail');
    else if (node.visited) cls.push('visited');
    else cls.push('dim-node');
    const act = availIds.has(node.id) ? `data-act="node" data-id="${node.id}" role="button" tabindex="0"` : '';
    return `<div class="${cls.join(' ')}" style="left:${node.x * 100}%;top:${node.y * 100}%" ${act}
      title="${info.label} — floor ${node.row + 1}">
      <div class="disc" style="color:hsl(${info.hue} 80% 78%)">${info.glyph}</div>
      <div class="nlabel">${node.type === 'boss' ? info.label : info.label}</div>
    </div>`;
  }).join('');
  const relics = state.relics.length
    ? state.relics.map(id => RELIC_BY_ID[id].glyph).join(' ') : '—';
  const legend = Object.entries(NODE_INFO)
    .map(([, info]) => `<div><span style="color:hsl(${info.hue} 80% 74%)">${info.glyph}</span>${info.label}</div>`)
    .join('');
  return `<div class="map-wrap">
    <div class="map-field">
      <svg class="map-svg" viewBox="0 0 1000 720" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
    </div>
    <aside class="map-side">
      <h2>❦ The Glasshouse</h2>
      <div class="row"><span>Health</span><b>♥ ${state.hp} / ${state.maxHp}</b></div>
      <div class="row"><span>Gold</span><b>⬢ ${state.gold}</b></div>
      <div class="row"><span>Deck</span><b>${state.deck.length} cards</b></div>
      <div class="row"><span>Potions</span><b>${state.potions.length} / ${state.potionSlots}</b></div>
      <div class="row"><span>Relics</span><b>${esc(relics)}</b></div>
      <div class="row"><span>Seed</span><b>${esc(state.seed)}</b></div>
      <div class="legend">${legend}</div>
      <p style="margin-top:12px;font-size:14px;line-height:1.5;color:#cfe8d8">
        Choose a glowing room. Every path climbs to the dome — and
        <b style="color:#ffb08a">the Thorn Engine</b>.</p>
      <button class="btn small ghost" data-act="deck">View deck [D]</button>
    </aside>
  </div>`;
}
