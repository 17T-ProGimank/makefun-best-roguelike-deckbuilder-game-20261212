// map.js — the branching conservatory map: 8 floors of nodes, each floor a
// row of choices wired to the next. Generation guarantees every node is
// reachable from the start and every path can reach the boss, and seeds the
// route with rests, a shop, events and elites so choices actually matter.
import { CONFIG } from './config.js';

let nextNodeId = 1;

// Node type for a middle floor, weighted by depth: elites and shops appear
// once the deck can handle them, rests get likelier before the boss.
function rollNodeType(rng, floor) {
  const pairs = [['battle', 52], ['event', 16]];
  if (floor >= 3) pairs.push(['elite', 13]);
  if (floor >= 2) pairs.push(['shop', 10]);
  if (floor >= 3) pairs.push(['rest', floor >= 6 ? 18 : 11]);
  return rng.weighted(pairs);
}

export function generateMap(rng) {
  const floors = [];
  const total = CONFIG.floors;
  for (let f = 0; f < total; f++) {
    const floorNum = f + 1;
    let nodes;
    if (floorNum === total) {
      nodes = [{ type: 'boss' }];
    } else if (floorNum === 1) {
      nodes = [{ type: 'battle' }, { type: 'battle' }, { type: 'battle' }];
    } else {
      const count = rng.int(3, 4);
      nodes = Array.from({ length: count }, () => ({ type: rollNodeType(rng, floorNum) }));
    }
    floors.push(nodes.map((n, i) => ({
      id: nextNodeId++, floor: floorNum, col: i, cols: nodes.length,
      type: n.type, next: [], visited: false,
    })));
  }
  // Guarantee the run's essentials exist somewhere on the route.
  const middle = floors.slice(1, total - 1).flat();
  const ensure = (type, floorLo, floorHi) => {
    if (middle.some((n) => n.type === type)) return;
    const candidates = middle.filter((n) => n.floor >= floorLo && n.floor <= floorHi && n.type === 'battle');
    if (candidates.length) rng.pick(candidates).type = type;
  };
  ensure('rest', 3, 7);
  ensure('rest', 5, 7);
  ensure('shop', 2, 6);
  ensure('elite', 3, 7);
  ensure('event', 2, 7);
  // No elite or rest hard against another of its kind in the same column run
  // is a nicety we skip; instead cap elites so a route is never all elites.
  let elites = middle.filter((n) => n.type === 'elite');
  while (elites.length > 3) { rng.pick(elites).type = 'battle'; elites = middle.filter((n) => n.type === 'elite'); }

  // Wire edges: each node links to the nearest node(s) on the next floor,
  // then repair so every next-floor node has at least one incoming edge.
  for (let f = 0; f < total - 1; f++) {
    const cur = floors[f];
    const nxt = floors[f + 1];
    const xOf = (n) => (n.col + 0.5) / n.cols;
    for (const node of cur) {
      const sorted = nxt.slice().sort((a, b) => Math.abs(xOf(a) - xOf(node)) - Math.abs(xOf(b) - xOf(node)));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of nxt) {
      if (!cur.some((n) => n.next.includes(target.id))) {
        const nearest = cur.slice().sort((a, b) =>
          Math.abs(xOf(a) - xOf(target)) - Math.abs(xOf(b) - xOf(target)))[0];
        nearest.next.push(target.id);
      }
    }
    for (const node of cur) node.next = [...new Set(node.next)];
  }
  return floors;
}

export function nodeById(map, id) {
  for (const floor of map) for (const n of floor) if (n.id === id) return n;
  return null;
}

// Nodes the player may move to: floor 1 at the start, else the current
// node's outgoing edges.
export function availableNodes(run) {
  if (!run.currentNodeId) return run.map[0];
  const cur = nodeById(run.map, run.currentNodeId);
  return cur ? cur.next.map((id) => nodeById(run.map, id)).filter(Boolean) : [];
}

// Structural check used by the self-test: from some floor-1 node, following
// edges, the boss is reachable, and no node is orphaned.
export function mapIsSound(map) {
  const seen = new Set();
  const stack = map[0].map((n) => n.id);
  while (stack.length) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    const node = nodeById(map, id);
    if (node) stack.push(...node.next);
  }
  const all = map.flat();
  return all.every((n) => seen.has(n.id)) &&
    all[all.length - 1].type === 'boss';
}
