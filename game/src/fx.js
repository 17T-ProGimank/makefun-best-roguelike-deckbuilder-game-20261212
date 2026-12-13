// fx.js — floating damage numbers and hit feedback, positioned over
// the fighters. The engine records fx events; this only paints them.
export function enemySlotLeft(index, count, isBoss) {
  if (isBoss) return 49;
  if (count === 1) return 62;
  if (count === 2) return index === 0 ? 50 : 73;
  return [44, 62, 80][index] || 62;
}

export function floatersHTML(state) {
  const c = state.combat;
  if (!c) return '';
  const isBoss = c.kind === 'boss';
  return c.fx.slice(-9).map((f, i) => {
    let left, top;
    if (f.target === 'hero') { left = 15.5; top = 34; }
    else {
      const idx = c.enemies.indexOf(f.target);
      left = enemySlotLeft(Math.max(0, idx), c.enemies.length, isBoss) + 6;
      top = isBoss ? 26 : 30;
    }
    const jitter = ((i * 37) % 5 - 2) * 1.6;
    return `<div class="floater ${f.kind}" style="left:${left + jitter}%;top:${top + (i % 3) * 4.5}%">${f.text}</div>`;
  }).join('');
}
