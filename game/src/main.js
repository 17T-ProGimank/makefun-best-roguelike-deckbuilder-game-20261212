// main.js — boot and screen flow. Owns the run + ui state, interprets every
// dispatch from input.js, and re-renders after each change. All rules live
// in combat.js / rewards.js; this file is traffic control.
import { cardDef, cardName } from './cards.js';
import { playCard, endTurn, usePotion, startCombat, canPlay } from './combat.js';
import { attachInput } from './input.js';
import { availableNodes, nodeById } from './map.js';
import { randomSeed } from './random.js';
import { renderApp } from './render.js';
import {
  grantCombatRewards, makeShopStock, rollEvent, restHealAmount,
  RELIC_BY_ID, POTION_BY_ID,
} from './rewards.js';
import { stageShot } from './shots.js';
import { sound } from './sound.js';
import { createRun, heal, addCardToDeck, addRelic, removeCardFromDeck } from './state.js';

const root = document.getElementById('app');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);

let run = null;
let ui = freshUi(Number(params.get('seed')) || randomSeed());
let messageTimer = null;
let endTimer = null;

function freshUi(seed) {
  return { screen: 'title', seed, selected: null, selectedPotion: null, reward: null,
    shop: null, event: null, eventOutcome: null, message: '', deckOpen: false, peekFrom: null };
}

function render() {
  root.innerHTML = renderApp(run, ui);
  statusEl.textContent = `Glasshouse of Thorns — ${ui.screen}` +
    (run ? `, floor ${run.floor}, HP ${run.hp} of ${run.maxHp}, gold ${run.gold}` : '');
}

function toast(text) {
  ui.message = text;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { ui.message = ''; render(); }, 2800);
}

function startRun(seed) {
  run = createRun(seed);
  ui = { ...freshUi(seed), screen: 'map' };
  toast(`🌱 Seed ${seed} — choose a floor-1 battle.`);
  render();
}

function enterNode(id) {
  if (ui.peekFrom) { toast('🗺 Just peeking — Esc returns to combat.'); render(); return; }
  const node = nodeById(run.map, id);
  if (!node || !availableNodes(run).some((n) => n.id === id)) return;
  run.currentNodeId = id;
  run.floor = node.floor;
  node.visited = true;
  run.stats.nodesVisited++;
  ui.message = '';
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
    ui.screen = 'combat';
    sound.attack();
  } else if (node.type === 'rest') {
    ui.screen = 'rest'; sound.heal();
  } else if (node.type === 'shop') {
    ui.shop = makeShopStock(run);
    ui.screen = 'shop'; sound.coin();
  } else if (node.type === 'event') {
    ui.event = rollEvent(run);
    ui.eventOutcome = null;
    ui.screen = 'event'; sound.click();
  }
  render();
}

// After any combat action, settle victory/defeat (with a beat to see it).
function settleCombat() {
  const c = run.combat;
  ui.selected = null;
  ui.selectedPotion = null;
  if (!c || !c.result) { render(); return; }
  render();
  clearTimeout(endTimer);
  endTimer = setTimeout(() => {
    if (c.result === 'won') {
      ui.reward = grantCombatRewards(run);
      if (ui.reward.relic) toast(`${RELIC_BY_ID[ui.reward.relic].icon} Relic claimed: ${RELIC_BY_ID[ui.reward.relic].name}`);
      ui.screen = 'reward';
      sound.victory();
    } else {
      ui.screen = 'death';
      sound.defeat();
    }
    render();
  }, 950);
}

function tryPlayCard(handIdx) {
  if (ui.screen !== 'combat' || !run.combat) return;
  const card = run.combat.hand[handIdx];
  if (!card) return;
  if (!canPlay(run, handIdx)) { toast('⚡ Not enough Energy for that card.'); render(); return; }
  ui.selectedPotion = null;
  if (cardDef(card).target === 'enemy') {
    ui.selected = ui.selected === handIdx ? null : handIdx;
    sound.click();
    render();
    return;
  }
  const res = playCard(run, handIdx, null);
  if (res.ok) sound.playCard();
  settleCombat();
}

function tryPotion(slot) {
  if (ui.screen !== 'combat' || !run.combat || !run.potions[slot]) {
    if (run && run.potions[slot]) toast('🧪 Potions are for combat.');
    render();
    return;
  }
  const potion = POTION_BY_ID[run.potions[slot]];
  ui.selected = null;
  if (potion.target === 'enemy') {
    ui.selectedPotion = ui.selectedPotion === slot ? null : slot;
    render();
    return;
  }
  const res = usePotion(run, slot, null);
  if (res.ok) sound.heal();
  settleCombat();
}

function afterReward() {
  const wasBoss = ui.reward && ui.reward.kind === 'boss';
  ui.reward = null;
  if (wasBoss) {
    run.over = 'win';
    ui.screen = 'win';
    sound.victory();
  } else {
    ui.screen = 'map';
    toast('🗺 Choose your next path.');
  }
  render();
}

function dispatch(action, arg) {
  const n = arg === undefined ? null : Number(arg);
  switch (action) {
    case 'start': sound.click(); startRun(ui.seed); break;
    case 'newSeed': ui.seed = randomSeed(); sound.click(); render(); break;
    case 'restart': sound.click(); startRun(randomSeed()); break;
    case 'restartSame': sound.click(); startRun(run.seed); break;
    case 'title': ui = freshUi(randomSeed()); run = null; render(); break;
    case 'node': enterNode(n); break;
    case 'card': case 'keyCard': tryPlayCard(n); break;
    case 'enemy': {
      if (ui.screen !== 'combat') break;
      if (ui.selected !== null) {
        const res = playCard(run, ui.selected, n);
        if (res.ok) sound.attack();
        settleCombat();
      } else if (ui.selectedPotion !== null) {
        const res = usePotion(run, ui.selectedPotion, n);
        if (res.ok) sound.poison();
        settleCombat();
      }
      break;
    }
    case 'potion': tryPotion(n); break;
    case 'endTurn':
      if (ui.screen === 'combat' && run.combat && !run.combat.result) {
        sound.turn();
        endTurn(run);
        settleCombat();
      }
      break;
    case 'rewardCard': {
      const id = ui.reward.cards[n];
      if (id) { addCardToDeck(run, id); toast(`🂠 ${cardDef({ id }).name} joins your deck.`); sound.coin(); }
      afterReward();
      break;
    }
    case 'skipReward': afterReward(); break;
    case 'restHeal': {
      const healed = heal(run, restHealAmount(run));
      toast(`❤ Rested and repaired: +${healed} HP.`);
      sound.heal();
      ui.screen = 'map'; render();
      break;
    }
    case 'restUpgrade': ui.screen = 'upgrade'; render(); break;
    case 'upgradeCard': {
      const card = run.deck.find((c) => c.uid === n);
      if (card && !card.upgraded) {
        card.upgraded = true;
        toast(`🔨 ${cardName(card)} — upgraded!`);
        sound.coin();
      }
      ui.screen = 'map'; render();
      break;
    }
    case 'shopCard': {
      const slot = ui.shop.cards[n];
      if (slot && !slot.sold && run.gold >= slot.price) {
        run.gold -= slot.price; slot.sold = true;
        addCardToDeck(run, slot.id);
        toast(`🂠 Bought ${cardDef({ id: slot.id }).name}.`);
        sound.coin();
      }
      render();
      break;
    }
    case 'shopRelic': {
      const slot = ui.shop.relic;
      if (slot && !slot.sold && run.gold >= slot.price) {
        run.gold -= slot.price; slot.sold = true;
        addRelic(run, slot.id);
        toast(`${RELIC_BY_ID[slot.id].icon} ${RELIC_BY_ID[slot.id].name} is yours.`);
        sound.coin();
      }
      render();
      break;
    }
    case 'shopPotion': {
      const slot = ui.shop.potions[n];
      const free = run.potions.indexOf(null);
      if (slot && !slot.sold && run.gold >= slot.price) {
        if (free < 0) { toast('🧪 Potion belt is full.'); }
        else {
          run.gold -= slot.price; slot.sold = true;
          run.potions[free] = slot.id;
          toast(`${POTION_BY_ID[slot.id].icon} Bought ${POTION_BY_ID[slot.id].name}.`);
          sound.coin();
        }
      }
      render();
      break;
    }
    case 'shopRemove':
      if (!ui.shop.removed && run.gold >= ui.shop.removePrice) ui.screen = 'remove';
      render();
      break;
    case 'removeCard': {
      const card = run.deck.find((c) => c.uid === n);
      if (card && removeCardFromDeck(run, n)) {
        run.gold -= ui.shop.removePrice;
        ui.shop.removed = true;
        toast(`🗑 ${cardName(card)} composted.`);
        sound.click();
      }
      ui.screen = 'shop'; render();
      break;
    }
    case 'eventChoice': {
      const choice = ui.event.choices[n];
      if (choice) {
        ui.eventOutcome = choice.apply(run);
        sound.coin();
      }
      render();
      break;
    }
    case 'leave':
      ui.screen = ui.screen === 'remove' ? 'shop' : 'map';
      ui.eventOutcome = null;
      render();
      break;
    case 'deck':
      if (run && ui.screen !== 'title') { ui.deckOpen = !ui.deckOpen; render(); }
      break;
    case 'closeDeck': ui.deckOpen = false; render(); break;
    case 'mapPeek':
      if (ui.screen === 'combat') { ui.peekFrom = 'combat'; ui.screen = 'map'; render(); }
      else if (ui.peekFrom) { ui.screen = ui.peekFrom; ui.peekFrom = null; render(); }
      break;
    case 'escape':
      if (ui.deckOpen) ui.deckOpen = false;
      else if (ui.peekFrom) { ui.screen = ui.peekFrom; ui.peekFrom = null; }
      else { ui.selected = null; ui.selectedPotion = null; }
      render();
      break;
    case 'confirm':
      if (ui.screen === 'title') startRun(ui.seed);
      break;
    case 'mute': sound.toggleMute(); render(); break;
    default: break;
  }
}

// Boot: staged screenshot, seeded run, or title.
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, Number(params.get('seed')) || 7);
  if (staged) { run = staged.run; ui = staged.ui; }
}
attachInput(root, dispatch);
render();
