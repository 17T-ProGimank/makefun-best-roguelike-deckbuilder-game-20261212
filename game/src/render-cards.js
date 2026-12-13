// render-cards.js — seed-packet cards: cream stock, rarity frames,
// a painted art panel per card, cost gem and legible rules text.
import { CARD_BY_ID, cardCost, cardName, cardText } from './cards-data.js';
import { esc } from './render-hud.js';

export function cardHTML(inst, opts = {}) {
  const def = CARD_BY_ID[inst.id];
  const cost = cardCost(def, inst.up);
  const cls = ['card', `rarity-${def.rarity}`];
  if (opts.size) cls.push(opts.size);
  if (opts.playable === true) cls.push('playable');
  if (opts.playable === false) cls.push('unplayable');
  if (opts.selected) cls.push('selected');
  const style = opts.tilt !== undefined
    ? `style="--tilt:${opts.tilt};--lift:${opts.lift || 0}"` : '';
  const attrs = opts.act ? `data-act="${opts.act}" data-i="${opts.index}"` : '';
  const tag = opts.act ? 'button' : 'div';
  return `<${tag} class="${cls.join(' ')}" ${style} ${attrs}
    title="${esc(cardName(def, inst.up))} — ${esc(cardText(def, inst.up))}">
    <span class="cost">${cost}</span>
    <div class="cname">${esc(cardName(def, inst.up))}</div>
    <div class="art" style="background:
      radial-gradient(circle at 50% 88%, hsl(${def.hue} 85% 72% / 0.9), transparent 62%),
      linear-gradient(165deg, hsl(${def.hue} 62% 46%), hsl(${(def.hue + 40) % 360} 58% 24%))">
      <span class="glyph">${def.glyph}</span>
    </div>
    <div class="typeline">${def.type} · ${def.rarity}</div>
    <div class="ctext">${esc(cardText(def, inst.up))}</div>
    ${opts.keyHint ? `<span class="key-hint">[${opts.keyHint}]</span>` : ''}
  </${tag}>`;
}

export function handHTML(state, ui) {
  const c = state.combat;
  const n = c.hand.length;
  const cards = c.hand.map((inst, i) => {
    const def = CARD_BY_ID[inst.id];
    const playable = cardCost(def, inst.up) <= c.energy && !c.over;
    const mid = (n - 1) / 2;
    return cardHTML(inst, {
      act: 'card', index: i, playable,
      selected: ui.selectedCard === i,
      tilt: (i - mid) * 4.2, lift: Math.abs(i - mid) * 9,
      keyHint: i + 1,
    });
  }).join('');
  return `<div class="hand">${cards}</div>`;
}

export function pilesHTML(combat) {
  return `<div class="piles">
    <div class="pile" title="Draw pile">${combat.drawPile.length}<small>DRAW</small></div>
    <div class="pile" title="Discard pile">${combat.discardPile.length}<small>DISCARD</small></div>
    <div class="pile" title="Exhausted cards">${combat.exhaustPile.length}<small>EXHAUST</small></div>
  </div>`;
}

export function energyOrb(combat) {
  return `<div class="energy-orb" title="Energy: spend it on cards, refills each turn">
    <div><b>${combat.energy}</b><small>ENERGY</small></div></div>`;
}
