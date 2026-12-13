// map-gen.js — the branching glasshouse: 7 floors of rooms under the
// boss dome. Every path reaches the boss; rest, shop, elite, event and
// treasure rooms are guaranteed to exist somewhere on the map.
import { CONFIG } from './config.js';

export const NODE_INFO = {
  battle: { glyph: '⚔', label: 'Battle', hue: 18 },
  elite: { glyph: '♛', label: 'Elite', hue: 350 },
  rest: { glyph: '☾', label: 'Rest', hue: 150 },
  shop: { glyph: '⚖', label: 'Shop', hue: 45 },
  event: { glyph: '?', label: 'Event', hue: 265 },
  treasure: { glyph: '⬡', label: 'Treasure', hue: 55 },
  boss: { glyph: '♔', label: 'THE THORN ENGINE', hue: 355 },
};

export function generateMap(rng) {
  const rows = CONFIG.floors - 1; // branching floors; boss sits on top
  const nodes = [];
  const byRow = [];
  for (let r = 0; r < rows; r++) {
    const count = r === 0 ? 3 : rng.int(3, CONFIG.columns);
    const cols = rng.shuffle([0, 1, 2, 3]).slice(0, count).sort((a, b) => a - b);
    byRow[r] = cols.map((col, i) => {
      const node = {
        id: `n${r}-${i}`, row: r, col, type: 'battle',
        x: 0.14 + col * 0.24 + rng.next() * 0.05,
        y: 0.92 - (r / (rows)) * 0.8,
        next: [], visited: false,
      };
      nodes.push(node);
      return node;
    });
  }
  // Edges: each node reaches 1-2 nodes on the floor above (nearby columns),
  // then repair orphans so every room is reachable and every path climbs.
  for (let r = 0; r < rows - 1; r++) {
    for (const node of byRow[r]) {
      const above = byRow[r + 1].slice()
        .sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      const links = rng.chance(0.55) ? 2 : 1;
      for (let i = 0; i < Math.min(links, above.length); i++) node.next.push(above[i].id);
    }
    for (const up of byRow[r + 1]) {
      if (!byRow[r].some(n => n.next.includes(up.id))) {
        const below = byRow[r].slice()
          .sort((a, b) => Math.abs(a.col - up.col) - Math.abs(b.col - up.col))[0];
        below.next.push(up.id);
      }
    }
  }
  const boss = { id: 'boss', row: rows, col: 1.5, type: 'boss', x: 0.5, y: 0.098, next: [], visited: false };
  nodes.push(boss);
  for (const node of byRow[rows - 1]) node.next = ['boss'];

  // Room types: weighted scatter, then force the guarantees.
  const scatter = { battle: 52, event: 14, elite: 9, rest: 9, shop: 8, treasure: 8 };
  for (let r = 1; r < rows; r++) {
    for (const node of byRow[r]) node.type = rng.weighted(scatter);
  }
  const force = (row, type) => { rng.pick(byRow[row]).type = type; };
  force(2, 'shop'); force(3, 'treasure'); force(4, 'elite');
  force(rows - 1, 'rest'); force(1, 'event');
  if (!nodes.some(n => n.type === 'elite')) force(5, 'elite');
  // No elite on the first two floors, no rest/shop gauntlet at the top.
  for (const node of byRow[1]) if (node.type === 'elite') node.type = 'battle';
  return { nodes, byRow, bossId: 'boss' };
}

export function nodeById(map, id) { return map.nodes.find(n => n.id === id); }

// Rooms the player may enter next: floor 0 at the start, else the
// outgoing edges of the room just cleared.
export function availableNodes(map, currentId) {
  if (!currentId) return map.byRow[0];
  const cur = nodeById(map, currentId);
  return cur.next.map(id => nodeById(map, id)).filter(Boolean);
}
