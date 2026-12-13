// input.js — keyboard play: 1-9 play a card (then 1-9 pick a target),
// E ends the turn, M peeks at the map, D opens the deck, Esc closes.
export function installKeyboard(handlers) {
  window.addEventListener('keydown', (ev) => {
    if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) {
      if (ev.key === 'Enter') handlers.onSeedEnter && handlers.onSeedEnter();
      return;
    }
    const k = ev.key.toLowerCase();
    if (k >= '1' && k <= '9') handlers.onNumber(Number(k) - 1);
    else if (k === 'e') handlers.onEndTurn();
    else if (k === 'm') handlers.onMap();
    else if (k === 'd') handlers.onDeck();
    else if (k === 'escape') handlers.onEscape();
    else if (k === 'enter') handlers.onEnter && handlers.onEnter();
  });
}
