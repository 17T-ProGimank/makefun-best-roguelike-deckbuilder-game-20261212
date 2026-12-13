// selftest.mjs — greedy-bot balance harness. Plays full runs headlessly
// through the same engine the browser ships: seeds 1..200, checks
// invariants every step, reports win rate / floor reached.
// Run: node tools/selftest.mjs [seeds] [difficulty]
import {
  newRun, availableNodes, nodeById, startCombat, playCard, endTurn,
  usePotion, needsTarget, shopStock, pickEvent, applyEventChoice,
  restHealAmount, treasureReward, heal, addCard, gainRelic, activeStance,
} from '../game/src/engine.js';
import { CARD_BY_ID, cardFx, cardCost } from '../game/src/cards.js';

const N = Number(process.argv[2] || 200);
const DIFF = Number(process.argv[3] || 0);
let violations = 0;
function check(cond, msg) { if (!cond) { violations++; console.error('VIOLATION:', msg); } }

function cardValue(card, c) {
  const def = CARD_BY_ID[card.id];
  const fx = cardFx(def, card.up);
  let v = 0;
  if (fx.dmg) v += fx.dmg * (fx.hits || 1) * (fx.aoe ? c.enemies.filter((e) => !e.dead).length : 1);
  v += (fx.block || 0) * 0.85 + (fx.bleed || 0) * 1.6 + (fx.weak || 0) * 4 + (fx.vuln || 0) * 4;
  v += (fx.str || 0) * 7 + (fx.thorns || 0) * 2.2 + (fx.regen || 0) * 5 + (fx.heal || 0) * 0.9;
  v += (fx.draw || 0) * 4 + (fx.energy || 0) * 6;
  v += (fx.energyPerTurn || 0) * 16 + (fx.drawPerTurn || 0) * 14 + (fx.atkBonus || 0) * 12;
  return v / (cardCost(def, card.up) + 0.6);
}

function fightBot(run, type) {
  const c = startCombat(run, type);
  let guard = 0;
  while (!c.over && guard++ < 200) {
    check(c.energy >= 0, 'energy negative');
    check(run.hp >= 0 && run.hp <= run.maxHp, 'hp bounds');
    const total = c.hand.length + c.drawPile.length + c.discard.length +
      c.exhaust.length + c.inPlay.length;
    check(total === run.deck.length, `pile total ${total} != deck ${run.deck.length}`);
    for (const e of c.enemies) check(e.hp >= 0 && e.hp <= e.maxHp, 'enemy hp bounds');
    if (run.hp < run.maxHp * 0.35) {
      const idx = run.potions.findIndex((p) => p === 'sake' || p === 'stone-skin');
      if (idx >= 0) usePotion(run, c, idx);
    }
    let played = true;
    while (played && !c.over) {
      played = false;
      const order = c.hand.map((card, i) => ({ i, v: cardValue(card, c) }))
        .sort((a, b) => b.v - a.v);
      for (const { i } of order) {
        const card = c.hand[i];
        if (!card) continue;
        const def = CARD_BY_ID[card.id];
        if (cardCost(def, card.up) > c.energy) continue;
        const alive = c.enemies.map((e, ti) => ({ e, ti })).filter(({ e }) => !e.dead);
        if (!alive.length) break;
        const target = needsTarget(def)
          ? alive.sort((a, b) => a.e.hp - b.e.hp)[0].ti : 0;
        const r = playCard(c, i, target);
        if (r.ok) { played = true; break; }
      }
    }
    if (!c.over) endTurn(c);
  }
  check(guard < 200, 'combat did not terminate');
  return c;
}

function chooseNode(run) {
  const options = availableNodes(run);
  const hpFrac = run.hp / run.maxHp;
  const score = (n) => {
    switch (n.type) {
      case 'boss': return 100;
      case 'rest': return hpFrac < 0.55 ? 90 : 30;
      case 'elite': return hpFrac > 0.7 ? 70 : 5;
      case 'shop': return run.gold >= 90 ? 60 : 25;
      case 'treasure': return 65;
      case 'event': return 45;
      default: return 50;
    }
  };
  return options.slice().sort((a, b) => score(b) - score(a))[0];
}

function playRun(seed) {
  const run = newRun(seed, DIFF);
  let floorReached = 1;
  let guard = 0;
  while (!run.over && guard++ < 40) {
    const node = chooseNode(run);
    if (!node) break;
    run.pos = node.id;
    run.path.push(node.id);
    node.visited = true;
    floorReached = Math.max(floorReached, node.floor + 1);
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      const c = fightBot(run, node.type);
      if (c.won && c.reward && c.reward.cards.length) {
        const best = c.reward.cards.slice().sort((a, b) => {
          const rank = { common: 0, uncommon: 1, rare: 2 };
          return rank[CARD_BY_ID[b.id].rarity] - rank[CARD_BY_ID[a.id].rarity];
        })[0];
        if (run.deck.length < 26) addCard(run, best.id, best.up);
      }
    } else if (node.type === 'rest') {
      if (run.hp < run.maxHp * 0.72) heal(run, restHealAmount(run));
      else {
        const c = run.deck.find((x) => !x.up && CARD_BY_ID[x.id].rarity !== 'common')
          || run.deck.find((x) => !x.up);
        if (c) c.up = true;
      }
    } else if (node.type === 'shop') {
      const stock = shopStock(run);
      for (const r of stock.relics) {
        if (run.gold >= r.price + 20) { run.gold -= r.price; gainRelic(run, r.id); }
      }
      for (const card of stock.cards) {
        if (CARD_BY_ID[card.id].rarity !== 'common' && run.gold >= card.price && run.deck.length < 26) {
          run.gold -= card.price; addCard(run, card.id); break;
        }
      }
      if (run.gold >= stock.removalPrice + 40 && run.deck.length > 10) {
        const idx = run.deck.findIndex((x) => x.id === 'guard' && !x.up);
        if (idx >= 0) { run.gold -= stock.removalPrice; run.deck.splice(idx, 1); }
      }
    } else if (node.type === 'event') {
      const ev = pickEvent(run);
      let done = false;
      for (let i = 0; i < ev.choices.length && !done; i++) {
        const fx = ev.choices[i].fx;
        if (fx.hurt && run.hp < 30) continue;
        done = applyEventChoice(run, ev, i).ok;
      }
      if (!done) applyEventChoice(run, ev, ev.choices.length - 1);
    } else if (node.type === 'treasure') {
      treasureReward(run);
    }
    check(run.gold >= 0, 'gold negative');
    check(run.hp >= 0 && run.hp <= run.maxHp, 'hp bounds after room');
  }
  return { won: run.won, floorReached, hp: run.hp, deck: run.deck.length, kills: run.stats.kills };
}

// Determinism spot-check: same seed twice, same outcome.
const a = playRun(42), b = playRun(42);
check(JSON.stringify(a) === JSON.stringify(b), 'determinism seed 42');

let wins = 0, floorSum = 0, hpSum = 0;
const floorHist = {};
for (let seed = 1; seed <= N; seed++) {
  const r = playRun(seed);
  if (r.won) wins++;
  floorSum += r.floorReached;
  hpSum += r.hp;
  floorHist[r.floorReached] = (floorHist[r.floorReached] || 0) + 1;
}
console.log(`seeds 1..${N} difficulty ${DIFF}`);
console.log(`win rate: ${(100 * wins / N).toFixed(1)}% (${wins}/${N})`);
console.log(`avg floor reached: ${(floorSum / N).toFixed(2)} / 8`);
console.log(`avg final HP: ${(hpSum / N).toFixed(1)}`);
console.log(`floor histogram: ${JSON.stringify(floorHist)}`);
console.log(`invariant violations: ${violations}`);
process.exit(violations ? 1 : 0);
