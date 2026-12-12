// input.js — mouse and keyboard, translated into (action, arg) dispatches
// that main.js interprets. Rendering marks every clickable with data-action.
export function attachInput(root, dispatch) {
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    dispatch(el.dataset.action, el.dataset.arg);
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') dispatch('keyCard', Number(key) - 1);
    else if (key === 'e') dispatch('endTurn');
    else if (key === 'd') dispatch('deck');
    else if (key === 'm') dispatch('mapPeek');
    else if (key === 'escape') dispatch('escape');
    else if (key === 'enter' || key === ' ') dispatch('confirm');
    else return;
    event.preventDefault();
  });
}
