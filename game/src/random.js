// random.js — a tiny seeded PRNG (mulberry32) so every run is reproducible
// from its seed: same seed, same map, same shuffles, same rewards.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), // inclusive both ends
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle(arr) {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    // Weighted pick from [[value, weight], ...].
    weighted(pairs) {
      const total = pairs.reduce((s, [, w]) => s + w, 0);
      let roll = next() * total;
      for (const [value, w] of pairs) { roll -= w; if (roll <= 0) return value; }
      return pairs[pairs.length - 1][0];
    },
  };
}

// A fresh run seed when the player does not supply one.
export function randomSeed() {
  return Math.floor(Math.random() * 900000) + 100000;
}
