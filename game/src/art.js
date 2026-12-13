// art.js — every picture in INKBOUND RONIN is hand-built inline SVG in an
// ukiyo-e woodblock idiom: flat ink shapes, bold black key-block outlines,
// a vermilion sun / paper moon disc, layered indigo mountains, seigaiha
// waves and print grain. No images, no fonts, no network.
import { hashSeed } from './rng.js';

export const INK = '#1c1712';
const PAPER = '#f3e9d2';

// Six print palettes: [skyTop, skyBottom, disc, farRange, nearRange, accent]
export const PALETTES = [
  ['#f6e3c2', '#eecfa3', '#c0392b', '#7a6a8c', '#2b3a55', '#d94f30'],
  ['#e9e2c8', '#d8dcb8', '#d9a441', '#6b7a5a', '#33402e', '#b85c2e'],
  ['#f3d9d7', '#ecc3c8', '#b83a26', '#8c5a6b', '#4a2438', '#e88ca0'],
  ['#d7e4ea', '#b9d2dd', '#e8eef2', '#5a7a93', '#1f3a5f', '#c0392b'],
  ['#2b3350', '#4a4468', '#f6e7c8', '#3a4468', '#1c2138', '#ffb347'],
  ['#e4e8d2', '#cdd8b0', '#c0392b', '#6b7a4a', '#2e4028', '#d9a441'],
];

function prng(seedText) {
  let s = hashSeed(seedText) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function grain(rand, w, h, n, color, opacity) {
  let out = '';
  for (let i = 0; i < n; i++) {
    out += `<circle cx="${(rand() * w).toFixed(0)}" cy="${(rand() * h).toFixed(0)}" r="${(0.6 + rand() * 1.4).toFixed(1)}" fill="${color}" opacity="${opacity}"/>`;
  }
  return out;
}
function waves(x, y, w, rows, color, opacity = 1) {
  // Seigaiha: overlapping scallop arcs, the classic wave pattern.
  let out = '';
  const r = 26;
  for (let row = 0; row < rows; row++) {
    const cy = y + row * 15;
    const off = row % 2 ? r : 0;
    for (let cx = x - r + off; cx < x + w + r; cx += r * 2) {
      out += `<path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${color}" stroke-width="3" opacity="${opacity}"/>`;
      out += `<path d="M ${cx - r * 0.62} ${cy} A ${r * 0.62} ${r * 0.62} 0 0 1 ${cx + r * 0.62} ${cy}" fill="none" stroke="${color}" stroke-width="2.4" opacity="${opacity * 0.8}"/>`;
    }
  }
  return out;
}
function pineBranch(x, y, s, flip, color) {
  const d = flip ? -1 : 1;
  let needles = '';
  const rand = prng(`pine${x}${y}`);
  for (let i = 0; i < 26; i++) {
    const t = rand();
    const bx = x + d * t * 150 * s;
    const by = y + Math.sin(t * 2.4) * 16 * s + (rand() - 0.5) * 26 * s;
    needles += `<path d="M ${bx} ${by} l ${d * (16 + rand() * 22) * s} ${(rand() - 0.7) * 18 * s}" stroke="${color}" stroke-width="${3.4 * s}" stroke-linecap="round"/>`;
  }
  return `<path d="M ${x} ${y} Q ${x + d * 80 * s} ${y - 22 * s} ${x + d * 165 * s} ${y + 6 * s}" fill="none" stroke="${INK}" stroke-width="${7 * s}" stroke-linecap="round"/>${needles}`;
}
function torii(x, y, s, color) {
  return `<g fill="${color}" stroke="${INK}" stroke-width="${3 * s}">
    <path d="M ${x - 62 * s} ${y} Q ${x} ${y - 16 * s} ${x + 62 * s} ${y} L ${x + 56 * s} ${y + 13 * s} Q ${x} ${y - 2 * s} ${x - 56 * s} ${y + 13 * s} Z"/>
    <rect x="${x - 44 * s}" y="${y + 26 * s}" width="${88 * s}" height="${9 * s}"/>
    <path d="M ${x - 40 * s} ${y + 10 * s} L ${x - 34 * s} ${y + 105 * s} L ${x - 22 * s} ${y + 105 * s} L ${x - 27 * s} ${y + 10 * s} Z"/>
    <path d="M ${x + 40 * s} ${y + 10 * s} L ${x + 34 * s} ${y + 105 * s} L ${x + 22 * s} ${y + 105 * s} L ${x + 27 * s} ${y + 10 * s} Z"/>
    <rect x="${x - 4 * s}" y="${y + 12 * s}" width="${8 * s}" height="${24 * s}"/></g>`;
}
function cloudBand(x, y, w, color, opacity) {
  return `<path d="M ${x} ${y} h ${w * 0.55} q ${w * 0.1} ${-13} ${w * 0.2} 0 h ${w * 0.25} q 4 12 -14 12 h ${-w + 14} q -16 -2 0 -12 Z" fill="${color}" opacity="${opacity}"/>`;
}
// Kasumi: the long flat-bottomed mist bands of a woodblock sky, ink-edged
// underneath so they read as carved blocks, not fog.
function kasumi(x, y, w, h, color, opacity) {
  const b = h * 0.42;
  return `<path d="M ${x} ${y} q ${w * 0.06} ${-h} ${w * 0.2} ${-h * 0.72}
    q ${w * 0.1} ${-h * 0.5} ${w * 0.24} ${-h * 0.34} q ${w * 0.16} ${-h * 0.34} ${w * 0.3} ${-h * 0.1}
    q ${w * 0.14} ${h * 0.1} ${w * 0.06} ${b} l ${-w * 0.92} 0 q ${-w * 0.1} ${-b * 0.7} ${-w * 0.02} ${-b} Z"
    fill="${color}" opacity="${opacity}"/>
  <path d="M ${x + w * 0.1} ${y + b * 0.55} h ${w * 0.72}" stroke="${INK}" stroke-width="3" opacity="${opacity * 0.4}" stroke-linecap="round"/>`;
}
// Falling sakura: notched petals tumbling across the whole print.
function petals(rand, n, yMax, opacity = 1) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = 16 + rand() * 1248, y = 66 + rand() * yMax, r = 7 + rand() * 9;
    const fill = ['#f2b8c6', '#e88ca0', '#f8d3dc', '#e79fb4'][i % 4];
    out += `<path d="M ${x} ${y} q ${r} ${-r * 0.9} ${r * 1.5} ${-r * 0.1}
      q ${-r * 0.2} ${r * 0.5} ${-r * 0.75} ${r * 0.45} q ${-r * 0.55} ${r * 0.05} ${-r * 0.75} ${-r * 0.35} Z"
      fill="${fill}" stroke="${INK}" stroke-width="1.7" opacity="${opacity}"
      transform="rotate(${(rand() * 300).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
  }
  return out;
}
// Rising embers / foxfire sparks for the night print.
function embers(rand, n) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = 30 + rand() * 1220, y = 110 + rand() * 520, r = 1.8 + rand() * 3.6;
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r * 2.6).toFixed(1)}" fill="#ffb347" opacity="0.16"/>
      <circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${i % 3 ? '#ffcf7a' : '#ff9a5c'}" opacity="0.92"/>`;
  }
  return out;
}
// A distant five-storey pagoda silhouette on the ridge.
function pagoda(x, y, s, color, lit) {
  let tiers = '';
  for (let i = 0; i < 5; i++) {
    const w = (86 - i * 13) * s, ty = y - i * 34 * s;
    tiers += `<path d="M ${x - w} ${ty} Q ${x} ${ty - 15 * s} ${x + w} ${ty} L ${x + w * 0.8} ${ty + 9 * s}
        L ${x - w * 0.8} ${ty + 9 * s} Z" fill="${color}" stroke="${INK}" stroke-width="${2.6 * s}"/>
      <rect x="${x - w * 0.52}" y="${ty + 8 * s}" width="${w * 1.04}" height="${24 * s}" fill="${color}"/>
      ${lit ? `<rect x="${x - 6 * s}" y="${ty + 13 * s}" width="${12 * s}" height="${13 * s}" fill="#ffcf7a"/>` : ''}`;
  }
  return `${tiers}<path d="M ${x} ${y - 168 * s} v ${-30 * s}" stroke="${color}" stroke-width="${5 * s}" stroke-linecap="round"/>
    <circle cx="${x}" cy="${y - 204 * s}" r="${6 * s}" fill="${lit ? '#ffcf7a' : color}"/>`;
}
// Stone lantern, optionally lit — flanks the torii on the road.
function stoneLantern(x, y, s, lit) {
  return `<g stroke="${INK}" stroke-width="${3 * s}">
    <path d="M ${x - 22 * s} ${y} Q ${x} ${y - 18 * s} ${x + 22 * s} ${y} L ${x + 15 * s} ${y + 9 * s} L ${x - 15 * s} ${y + 9 * s} Z" fill="#5a6b7a"/>
    <rect x="${x - 13 * s}" y="${y + 9 * s}" width="${26 * s}" height="${24 * s}" fill="${lit ? '#ffcf7a' : '#8a97a3'}"/>
    <rect x="${x - 5 * s}" y="${y + 33 * s}" width="${10 * s}" height="${34 * s}" fill="#5a6b7a"/>
    <rect x="${x - 17 * s}" y="${y + 67 * s}" width="${34 * s}" height="${9 * s}" fill="#4a5a68"/></g>
    ${lit ? `<circle cx="${x}" cy="${y + 21 * s}" r="${30 * s}" fill="#ffb347" opacity="0.2"/>` : ''}`;
}
// A row of little pine silhouettes standing on a ridge line.
function ridgePines(points, color) {
  return points.map(([x, y, s]) => `<path d="M ${x} ${y} l ${5 * s} ${-16 * s} l ${4 * s} ${7 * s}
      l ${6 * s} ${-11 * s} l ${3 * s} ${20 * s} Z M ${x + 7 * s} ${y} v ${7 * s}"
      fill="${color}" stroke="${color}" stroke-width="${3 * s}" stroke-linejoin="round"/>`).join('');
}

// ------------------------------------------------------------ backdrop
// A dense woodblock landscape, not a stage flat: haloed disc, kasumi mist
// bands, three mountain ranges with snow and ridge pines, a pagoda, the
// torii road with stone lanterns, seigaiha water, pine branches framing
// both top corners, and sakura (day) or embers (night) through the air.
export function backdropSVG(night = false) {
  const rand = prng(night ? 'night' : 'day');
  const sky = night ? ['#171d36', '#3d3a5e'] : ['#f8e7c4', '#f0cf9c'];
  const disc = night ? '#f6e7c8' : '#c0392b';
  const discX = 985, discY = night ? 196 : 208, discR = night ? 146 : 134;
  const cloud = night ? '#2c3358' : '#fbf3dd';
  const far = night ? '#333d66' : '#9a86a8';
  const mid = night ? '#27304f' : '#6b5a86';
  const near = night ? '#1a2138' : '#2b3a55';
  let birds = '';
  for (let i = 0; i < 9; i++) {
    const x = 150 + rand() * 760, y = 84 + rand() * 170, s = 0.65 + rand() * 0.9;
    birds += `<path d="M ${x} ${y} q ${9 * s} ${-8 * s} ${18 * s} 0 q ${9 * s} ${-8 * s} ${18 * s} 0" fill="none" stroke="${night ? '#a8b4d4' : INK}" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>`;
  }
  // Milky-way spill of faint stars across the night sky.
  let milky = '';
  if (night) {
    for (let i = 0; i < 110; i++) {
      const t = rand();
      milky += `<circle cx="${(120 + t * 980 + (rand() - 0.5) * 130).toFixed(0)}"
        cy="${(70 + t * 230 + (rand() - 0.5) * 90).toFixed(0)}"
        r="${(0.7 + rand() * 1.5).toFixed(1)}" fill="#ffffff" opacity="${(0.25 + rand() * 0.55).toFixed(2)}"/>`;
    }
  }
  const snow = (x, y, w, d) =>
    `<path d="M ${x - w} ${y + d} L ${x} ${y} L ${x + w} ${y + d} L ${x + w * 0.55} ${y + d * 1.25}
      L ${x + w * 0.18} ${y + d * 0.82} L ${x - w * 0.22} ${y + d * 1.3} L ${x - w * 0.58} ${y + d * 0.9} Z" fill="${night ? '#dfe6f4' : PAPER}"/>`;
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky[0]}"/><stop offset="0.62" stop-color="${sky[1]}"/>
      <stop offset="1" stop-color="${night ? '#55496e' : '#eecfa3'}"/></linearGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.42" r="0.85">
      <stop offset="0.62" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#140f0a" stop-opacity="${night ? 0.42 : 0.2}"/></radialGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#sky)"/>
  ${milky}${night ? grain(rand, 1280, 400, 130, '#ffffff', 0.85) : ''}
  <circle cx="${discX}" cy="${discY}" r="${discR + 44}" fill="none" stroke="${night ? '#f6e7c8' : '#d94f30'}" stroke-width="3" opacity="0.4"/>
  <circle cx="${discX}" cy="${discY}" r="${discR + 22}" fill="none" stroke="${night ? '#f6e7c8' : '#d94f30'}" stroke-width="5" opacity="0.55"/>
  <circle cx="${discX}" cy="${discY}" r="${discR}" fill="${disc}" stroke="${INK}" stroke-width="5.4"/>
  ${night ? `<circle cx="${discX - 48}" cy="${discY - 42}" r="19" fill="#e3d2a8"/>
    <circle cx="${discX + 40}" cy="${discY + 30}" r="13" fill="#e3d2a8"/>
    <circle cx="${discX + 62}" cy="${discY - 58}" r="9" fill="#e3d2a8"/>
    <path d="M ${discX - discR + 6} ${discY + 52} q 60 26 118 8 q -52 34 -118 -8 Z" fill="#e9d9b4" opacity="0.8"/>`
    : `<path d="M ${discX - discR + 10} ${discY + 58} q 70 30 140 10 q -64 38 -140 -10 Z" fill="#a02c22" opacity="0.55"/>`}
  ${birds}
  ${kasumi(-30, 128, 520, 44, cloud, night ? 0.85 : 0.92)}
  ${kasumi(700, 96, 430, 38, cloud, night ? 0.8 : 0.8)}
  ${kasumi(240, 238, 470, 40, cloud, night ? 0.75 : 0.78)}
  ${kasumi(880, 322, 460, 42, cloud, night ? 0.8 : 0.7)}
  ${kasumi(-60, 330, 380, 36, cloud, night ? 0.7 : 0.62)}
  <path d="M0 486 L150 372 L300 452 L470 336 L640 462 L820 352 L1000 458 L1160 382 L1280 440 L1280 800 L0 800 Z" fill="${far}" opacity="0.88"/>
  ${snow(470, 336, 52, 40)}${snow(820, 352, 46, 36)}${snow(150, 372, 38, 30)}
  ${pagoda(196, 486, 0.62, night ? '#141a30' : '#4a3a5e', night)}
  <path d="M0 560 L190 442 L360 536 L540 428 L730 548 L920 440 L1100 540 L1280 468 L1280 800 L0 800 Z" fill="${mid}"/>
  ${snow(540, 428, 44, 34)}${snow(920, 440, 40, 30)}
  ${ridgePines([[120, 492, 1], [168, 470, 0.8], [420, 486, 0.9], [806, 492, 1], [856, 472, 0.75], [1180, 506, 0.9], [1226, 492, 0.7]], night ? '#10162a' : '#3d3054')}
  ${kasumi(60, 520, 560, 34, cloud, night ? 0.55 : 0.42)}
  ${kasumi(700, 540, 620, 36, cloud, night ? 0.5 : 0.38)}
  <path d="M0 626 L230 512 L450 606 L680 500 L920 612 L1120 528 L1280 592 L1280 800 L0 800 Z" fill="${near}"/>
  ${ridgePines([[300, 566, 1.1], [352, 584, 0.85], [1010, 572, 1.05], [1064, 556, 0.8], [90, 588, 0.9]], night ? '#0c1122' : '#1c2942')}
  ${torii(640, 446, 1.02, night ? '#8c2b22' : '#b83a26')}
  ${stoneLantern(548, 486, 0.92, night)}${stoneLantern(732, 486, 0.92, night)}
  <path d="M596 640 Q640 566 684 640 L716 640 Q668 540 640 540 Q612 540 564 640 Z" fill="${night ? '#2c3358' : '#8a7a5e'}" opacity="0.55"/>
  <rect y="640" width="1280" height="160" fill="${night ? '#101a34' : '#1f3a5f'}"/>
  ${waves(0, 664, 1280, 9, night ? '#7a93b8' : '#9fd8e8', 0.8)}
  ${waves(0, 656, 1280, 2, night ? '#c8d6ee' : '#e8f4f8', 0.55)}
  ${pineBranch(-14, 86, 1.38, false, night ? '#1e3a2c' : '#2e5a44')}
  ${pineBranch(-20, 154, 0.88, false, night ? '#24422f' : '#35684c')}
  ${pineBranch(1294, 82, 1.26, true, night ? '#1e3a2c' : '#2e5a44')}
  ${pineBranch(1300, 150, 0.82, true, night ? '#24422f' : '#35684c')}
  ${night ? embers(rand, 52) + petals(rand, 16, 470, 0.75) : petals(rand, 64, 540)}
  ${grain(rand, 1280, 800, 430, INK, 0.055)}
  <rect width="1280" height="800" fill="url(#vignette)"/>
  <rect width="1280" height="800" fill="none" stroke="${INK}" stroke-width="10"/>
</svg>`;
}

// ------------------------------------------------------------ card art
function motifSVG(motif, pal, rand) {
  const ink = INK, acc = pal[5], near = pal[4];
  const cx = 100, cy = 78;
  switch (motif) {
    case 'slash': return `<path d="M28 122 Q100 30 176 22 Q110 78 44 132 Z" fill="#f8f4e6" stroke="${ink}" stroke-width="4"/>
      <path d="M40 126 L168 30" stroke="${acc}" stroke-width="5" stroke-linecap="round"/>
      ${[0, 1, 2, 3].map((i) => `<circle cx="${52 + i * 30}" cy="${112 - i * 20}" r="${3.4 - i * 0.5}" fill="${acc}"/>`).join('')}`;
    case 'wave': return `<path d="M8 128 Q20 58 74 40 Q132 22 150 62 Q160 88 132 92 Q112 94 112 76 Q112 62 128 64" fill="#2e6f8e" stroke="${ink}" stroke-width="4"/>
      <path d="M26 116 Q44 70 86 56 M48 122 Q66 88 104 76 M76 126 Q94 104 124 98" fill="none" stroke="#d7ecf5" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M8 128 Q60 104 118 120 Q160 130 194 116 L194 140 L8 140 Z" fill="#1f4a63" stroke="${ink}" stroke-width="3"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${34 + i * 22}" cy="${52 - Math.sin(i) * 12}" r="${5 - (i % 3)}" fill="#f8f4e6" stroke="${ink}" stroke-width="2"/>`).join('')}`;
    case 'petals': {
      let p = `<path d="M-6 138 Q60 96 96 44 Q116 14 150 -6" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>`;
      for (let i = 0; i < 9; i++) {
        const t = i / 8, bx = 18 + t * 128, by = 126 - t * 112;
        p += `<circle cx="${bx}" cy="${by}" r="${10 + rand() * 7}" fill="#f2b8c6" stroke="${ink}" stroke-width="2.2"/><circle cx="${bx + 9}" cy="${by - 7}" r="${7 + rand() * 5}" fill="#f8d3dc" stroke="${ink}" stroke-width="2"/>`;
      }
      for (let i = 0; i < 26; i++) {
        const x = 14 + rand() * 172, y = 8 + rand() * 118, r = 5.5 + rand() * 7;
        p += `<path d="M ${x} ${y} q ${r} ${-r} ${r * 1.5} 0 q ${-r * 0.5} ${r * 1.4} ${-r * 1.5} 0 Z" fill="${i % 3 ? '#f2b8c6' : '#e88ca0'}" stroke="${ink}" stroke-width="1.6" transform="rotate(${rand() * 160} ${x} ${y})"/>`;
      }
      return p;
    }
    case 'moon': return `<circle cx="${cx}" cy="66" r="42" fill="#f6e7c8" stroke="${ink}" stroke-width="4"/>
      <circle cx="86" cy="52" r="7" fill="#e3d2a8"/><circle cx="114" cy="78" r="5" fill="#e3d2a8"/>
      <path d="M20 128 Q100 104 182 128 L182 140 L20 140 Z" fill="${near}"/>${grain(rand, 200, 90, 26, '#ffffff', 0.9)}`;
    case 'sun': return `<circle cx="${cx}" cy="70" r="40" fill="${acc}" stroke="${ink}" stroke-width="4"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const a = i * Math.PI / 6;
        return `<path d="M ${cx + Math.cos(a) * 48} ${70 + Math.sin(a) * 48} L ${cx + Math.cos(a) * 62} ${70 + Math.sin(a) * 62}" stroke="${acc}" stroke-width="5" stroke-linecap="round"/>`;
      }).join('')}`;
    case 'mountain': return `<path d="M6 134 L74 30 L112 82 L138 44 L196 134 Z" fill="${near}" stroke="${ink}" stroke-width="4"/>
      <path d="M56 56 L74 30 L94 58 L82 64 L74 52 L66 66 Z" fill="#f8f4e6"/>
      <path d="M126 62 L138 44 L152 64 L144 68 L138 60 L132 70 Z" fill="#f8f4e6"/>`;
    case 'pine': return `<path d="M96 140 L102 84 L94 40 L106 40 L104 84 L112 140 Z" fill="#4a3423" stroke="${ink}" stroke-width="3"/>
      ${pineBranch(102, 44, 0.62, false, '#2e5a44')}${pineBranch(100, 66, 0.55, true, '#35684c')}${pineBranch(102, 26, 0.45, true, '#2e5a44')}`;
    case 'torii': return torii(cx, 18, 1.02, '#b83a26') + waves(0, 132, 200, 1, '#9fd8e8', 0.9);
    case 'lantern': return `<rect x="88" y="10" width="24" height="10" fill="${ink}"/>
      <path d="M72 26 Q100 14 128 26 L122 104 Q100 116 78 104 Z" fill="#f2d492" stroke="${ink}" stroke-width="4"/>
      <path d="M72 48 Q100 38 128 48 M74 72 Q100 62 126 72 M78 96 Q100 88 122 96" fill="none" stroke="${acc}" stroke-width="3"/>
      <circle cx="100" cy="66" r="13" fill="${acc}"/><rect x="90" y="108" width="20" height="9" fill="${ink}"/>
      <path d="M100 117 v16" stroke="${acc}" stroke-width="4"/>`;
    case 'umbrella': return `<path d="M16 92 Q100 -6 184 92 Q158 74 134 92 Q112 72 100 92 Q86 72 64 92 Q42 74 16 92 Z" fill="${acc}" stroke="${ink}" stroke-width="4"/>
      <path d="M100 40 L34 88 M100 40 L70 86 M100 40 L132 86 M100 40 L168 88" stroke="${ink}" stroke-width="2.4" opacity="0.55"/>
      <path d="M100 44 V126 q0 12 -13 10" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
    case 'rain': {
      let r = cloudBand(24, 26, 150, near, 0.95);
      for (let i = 0; i < 26; i++) {
        const x = 14 + rand() * 172, y = 44 + rand() * 82;
        r += `<path d="M ${x} ${y} l -7 17" stroke="${i % 4 ? '#5a7a93' : acc}" stroke-width="3" stroke-linecap="round"/>`;
      }
      return r;
    }
    case 'lightning': return `${cloudBand(20, 24, 160, near, 0.95)}
      <path d="M112 34 L76 92 L102 92 L78 136 L134 76 L106 76 L130 34 Z" fill="#f2c94c" stroke="${ink}" stroke-width="3.6"/>`;
    case 'koi': return `<path d="M34 104 Q66 52 128 44 Q162 40 176 58 Q150 66 138 84 Q112 122 62 122 Q40 120 34 104 Z" fill="#e8e2d2" stroke="${ink}" stroke-width="4"/>
      <circle cx="74" cy="76" r="17" fill="${acc}"/><circle cx="118" cy="98" r="12" fill="${acc}"/>
      <path d="M34 104 L10 84 Q16 108 8 128 Z" fill="${acc}" stroke="${ink}" stroke-width="3.4"/>
      <circle cx="158" cy="58" r="4.4" fill="${ink}"/>${waves(0, 132, 200, 1, '#9fd8e8', 0.9)}`;
    case 'crane': return `<path d="M22 108 Q66 96 96 66 Q126 38 172 30 Q140 58 128 84 Q112 118 66 122 Q36 124 22 108 Z" fill="#f8f4e6" stroke="${ink}" stroke-width="4"/>
      <path d="M96 66 Q70 30 30 16 Q66 48 74 78 Z" fill="#e8e2d2" stroke="${ink}" stroke-width="3.4"/>
      <path d="M128 84 L176 116 M122 92 L164 126" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="166" cy="34" r="6" fill="${acc}"/><path d="M172 32 L194 40 L171 42 Z" fill="${ink}"/>
      <circle cx="164" cy="33" r="2.4" fill="${ink}"/>`;
    case 'bamboo': {
      let b = '';
      for (const [x, h] of [[44, 128], [92, 140], [140, 118]]) {
        b += `<rect x="${x}" y="${140 - h}" width="15" height="${h}" rx="6" fill="#4a7a4e" stroke="${ink}" stroke-width="3.4"/>`;
        for (let y = 140 - h + 30; y < 136; y += 30) b += `<path d="M ${x} ${y} h15" stroke="${ink}" stroke-width="3"/>`;
        b += `<path d="M ${x + 14} ${140 - h + 16} q 30 -14 44 -4 q -24 14 -44 4 Z" fill="#5a8c5e" stroke="${ink}" stroke-width="2.6"/>`;
        b += `<path d="M ${x} ${140 - h + 40} q -28 -12 -40 -2 q 22 12 40 2 Z" fill="#5a8c5e" stroke="${ink}" stroke-width="2.6"/>`;
      }
      return b;
    }
    case 'foxfire': {
      let f = `<path d="M8 134 Q60 112 104 128 Q152 142 194 122 L194 140 L8 140 Z" fill="${near}"/>`;
      for (let i = 0; i < 9; i++) {
        const x = 22 + rand() * 156, y = 22 + rand() * 88, r = 7 + rand() * 11;
        f += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffb347" opacity="0.28"/>
          <path d="M ${x} ${y - r} Q ${x + r * 0.8} ${y} ${x} ${y + r * 0.8} Q ${x - r * 0.8} ${y} ${x} ${y - r} Z" fill="#ffcf7a" stroke="${acc}" stroke-width="2"/>`;
      }
      return f;
    }
    case 'bridge': return `<path d="M4 112 Q100 52 196 112 L196 126 Q100 70 4 126 Z" fill="#8c3a34" stroke="${ink}" stroke-width="4"/>
      ${[30, 62, 94, 126, 158].map((x) => `<path d="M ${x} ${104 - Math.sin((x / 200) * Math.PI) * 26} v -22" stroke="${ink}" stroke-width="5"/>`).join('')}
      <path d="M10 92 Q100 34 190 92" fill="none" stroke="${ink}" stroke-width="5"/>${waves(0, 134, 200, 1, '#9fd8e8', 0.9)}`;
    case 'mist': return `${cloudBand(8, 44, 170, '#f8f4e6', 0.95)}${cloudBand(30, 82, 150, '#f8f4e6', 0.85)}
      ${cloudBand(2, 112, 180, '#eef0e6', 0.9)}<path d="M150 44 L168 12 L186 44 Z" fill="${near}"/>`;
    case 'teahouse': return `<path d="M34 62 L100 22 L166 62 L154 70 L100 38 L46 70 Z" fill="${near}" stroke="${ink}" stroke-width="4"/>
      <rect x="52" y="70" width="96" height="62" fill="#f3e9d2" stroke="${ink}" stroke-width="4"/>
      <rect x="66" y="84" width="26" height="34" fill="#f2d492" stroke="${ink}" stroke-width="3"/>
      <rect x="108" y="84" width="26" height="34" fill="#f2d492" stroke="${ink}" stroke-width="3"/>
      <path d="M100 132 v-44" stroke="${ink}" stroke-width="4"/>`;
    case 'scroll': return `<rect x="52" y="16" width="96" height="108" fill="#f8f0da" stroke="${ink}" stroke-width="4"/>
      <rect x="42" y="10" width="116" height="12" rx="6" fill="#8c3a34" stroke="${ink}" stroke-width="3"/>
      <rect x="42" y="120" width="116" height="12" rx="6" fill="#8c3a34" stroke="${ink}" stroke-width="3"/>
      ${[0, 1, 2].map((col) => [0, 1, 2, 3].map((row) =>
        `<path d="M ${66 + col * 30} ${38 + row * 20} h14 M ${73 + col * 30} ${32 + row * 20} v12" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>`).join('')).join('')}
      <rect x="118" y="96" width="18" height="18" fill="${acc}"/>`;
    case 'drum': return `<circle cx="100" cy="76" r="50" fill="#f3e9d2" stroke="${ink}" stroke-width="5"/>
      <circle cx="100" cy="76" r="38" fill="none" stroke="${acc}" stroke-width="4"/>
      ${Array.from({ length: 8 }, (_, i) => {
        const a = i * Math.PI / 4;
        return `<circle cx="${100 + Math.cos(a) * 44}" cy="${76 + Math.sin(a) * 44}" r="3.6" fill="${ink}"/>`;
      }).join('')}
      <path d="M138 30 L172 8 M52 34 L22 12" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="176" cy="6" r="7" fill="${acc}"/><circle cx="18" cy="10" r="7" fill="${acc}"/>`;
    case 'fan': return `<path d="M100 128 L26 62 Q100 4 174 62 Z" fill="#f3e9d2" stroke="${ink}" stroke-width="4"/>
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = Math.PI * (0.14 + i * 0.12);
        return `<path d="M100 128 L ${100 + Math.cos(a) * -86} ${128 - Math.sin(a) * 86}" stroke="${ink}" stroke-width="2.6"/>`;
      }).join('')}
      <circle cx="100" cy="74" r="24" fill="${acc}"/><circle cx="100" cy="128" r="6" fill="${ink}"/>`;
    case 'arrows': return `${[0, 1, 2, 3].map((i) => {
      const y = 34 + i * 26;
      return `<path d="M18 ${y + 16} L168 ${y - 12}" stroke="${ink}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M168 ${y - 12} L146 ${y - 14} L158 ${y + 2} Z" fill="#c8ccd2" stroke="${ink}" stroke-width="2.6"/>
        <path d="M18 ${y + 16} l -4 -14 M18 ${y + 16} l 14 -6" stroke="${acc}" stroke-width="5" stroke-linecap="round"/>`;
    }).join('')}`;
    case 'river': return `<path d="M70 -4 Q130 40 92 76 Q56 110 120 144 L62 144 Q6 104 44 66 Q80 30 18 -4 Z" fill="#5a8cb8" stroke="${ink}" stroke-width="3.6"/>
      ${waves(96, 44, 90, 3, '#d7ecf5', 0.9)}${pineBranch(196, 116, 0.5, true, '#2e5a44')}`;
    case 'snow': {
      let s = `<path d="M6 134 L74 40 L118 96 L144 56 L196 134 Z" fill="${near}" stroke="${ink}" stroke-width="4"/>
        <path d="M58 64 L74 40 L92 66 L80 70 L74 60 L67 72 Z" fill="#ffffff"/>`;
      for (let i = 0; i < 30; i++) {
        const x = 8 + rand() * 184, y = 6 + rand() * 110;
        s += `<path d="M ${x - 4} ${y} h8 M ${x} ${y - 4} v8" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>`;
      }
      return s;
    }
    case 'wind': return `${[0, 1, 2].map((i) => {
      const y = 36 + i * 34;
      return `<path d="M14 ${y} Q90 ${y - 22} 150 ${y - 6} Q186 ${y + 4} 172 ${y + 18} Q160 ${y + 28} 148 ${y + 16}" fill="none" stroke="${i === 1 ? acc : ink}" stroke-width="5" stroke-linecap="round"/>`;
    }).join('')}${grain(rand, 200, 140, 20, acc, 0.7)}`;
    default: return `<circle cx="100" cy="70" r="38" fill="${acc}" stroke="${ink}" stroke-width="4"/>`;
  }
}

// A collectible-print scene for one card: sky, disc, ranges, motif, grain.
export function cardArtSVG(def, uid) {
  const pal = PALETTES[def.pal % PALETTES.length];
  const rand = prng(def.id);
  const discX = 38 + rand() * 124, discY = 30 + rand() * 26, discR = 19 + rand() * 13;
  const gid = `cg${uid}`;
  return `<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient></defs>
  <rect width="200" height="140" fill="url(#${gid})"/>
  <circle cx="${discX.toFixed(0)}" cy="${discY.toFixed(0)}" r="${discR.toFixed(0)}" fill="${pal[2]}" stroke="${INK}" stroke-width="3"/>
  ${cloudBand(6 + rand() * 60, 20 + rand() * 22, 92, PAPER, 0.5)}
  <path d="M0 104 L42 70 L82 98 L128 64 L168 96 L200 76 L200 140 L0 140 Z" fill="${pal[3]}" opacity="0.85"/>
  <path d="M0 124 L56 96 L112 120 L160 100 L200 118 L200 140 L0 140 Z" fill="${pal[4]}"/>
  ${motifSVG(def.motif, pal, rand)}
  ${grain(rand, 200, 140, 46, INK, 0.07)}
  <rect x="3" y="3" width="194" height="134" fill="none" stroke="${INK}" stroke-width="3"/>
</svg>`;
}

// ------------------------------------------------------------ figures
const eye = (x, y, r = 5) =>
  `<circle cx="${x}" cy="${y}" r="${r * 2.9}" fill="#ffd75e" opacity="0.3"/>
   <circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="#ffb347" opacity="0.4"/>
   <circle cx="${x}" cy="${y}" r="${r}" fill="#ffe27a" stroke="${INK}" stroke-width="1.7"/>
   <circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="#7a3a10"/>`;
const horn = (x, y, s, flip, color = '#f2d492') =>
  `<path d="M ${x} ${y} Q ${x + (flip ? -26 : 26) * s} ${y - 34 * s} ${x + (flip ? -12 : 12) * s} ${y - 58 * s} Q ${x + (flip ? 8 : -8) * s} ${y - 30 * s} ${x + (flip ? 14 : -14) * s} ${y + 2 * s} Z" fill="${color}" stroke="${INK}" stroke-width="4"/>`;

export function roninSVG() {
  // The ronin mid-stance: scarf streaming, hat shadow over glowing eyes,
  // folded gi, pleated hakama, and a katana catching the light.
  return `<svg viewBox="0 0 320 360" aria-label="The inkbound ronin">
  <ellipse cx="160" cy="340" rx="112" ry="15" fill="${INK}" opacity="0.26"/>
  <path d="M124 96 Q44 104 8 158 Q58 146 96 160 Q44 182 30 232 Q92 198 124 168 Q104 214 122 256 Q140 196 140 140 Z" fill="#b83a26" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M96 160 Q58 168 34 196 M118 178 Q84 200 66 230" fill="none" stroke="#7a2418" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M30 232 l-12 18 M44 220 l-8 20 M8 158 l-6 16" stroke="#b83a26" stroke-width="5" stroke-linecap="round"/>
  <path d="M202 204 L296 116 L312 130 L220 232 Z" fill="#dfe5ea" stroke="${INK}" stroke-width="4"/>
  <path d="M212 214 L300 128" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
  <path d="M296 116 L318 94 L312 130 Z" fill="#f8fbfd" stroke="${INK}" stroke-width="3.4"/>
  <ellipse cx="206" cy="216" rx="17" ry="9" fill="#8a6414" stroke="${INK}" stroke-width="3.6" transform="rotate(-42 206 216)"/>
  <path d="M188 228 L214 202" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
  <path d="M192 224 l6 -6 M198 218 l6 -6 M204 212 l6 -6" stroke="#d9a441" stroke-width="3.4"/>
  <path d="M104 148 Q160 124 216 148 L234 260 Q160 286 86 260 Z" fill="#2b3a55" stroke="${INK}" stroke-width="5.4"/>
  <path d="M216 148 L234 260 Q196 274 168 276 L186 140 Q202 142 216 148 Z" fill="#1c2942" opacity="0.75"/>
  <path d="M126 140 L190 240 M198 140 L138 242" stroke="#f3e9d2" stroke-width="14"/>
  <path d="M126 140 L190 240 M198 140 L138 242" stroke="#c9b98f" stroke-width="14" stroke-dasharray="3 9" opacity="0.7"/>
  <path d="M112 176 q14 10 12 30 M208 176 q-12 12 -10 30 M160 196 v26" fill="none" stroke="#16203c" stroke-width="4" stroke-linecap="round"/>
  <path d="M96 222 Q160 244 226 222 L230 254 Q160 278 92 254 Z" fill="#b83a26" stroke="${INK}" stroke-width="4.4"/>
  <path d="M96 236 Q160 256 228 236" fill="none" stroke="#7a2418" stroke-width="4"/>
  <circle cx="160" cy="240" r="11" fill="#8c2b22" stroke="${INK}" stroke-width="3.6"/>
  <path d="M152 250 q-8 26 -20 38 M170 250 q6 24 18 34" fill="none" stroke="#b83a26" stroke-width="9" stroke-linecap="round"/>
  <rect x="200" y="226" width="36" height="15" rx="4" fill="#1c1712" transform="rotate(24 218 233)"/>
  <path d="M102 254 L80 332 L134 332 L152 272 L174 332 L232 332 L214 254 Q160 276 102 254 Z" fill="#3a4468" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M118 272 L106 328 M140 276 L134 330 M186 276 L196 330 M206 268 L220 328" stroke="#232c4a" stroke-width="4.4"/>
  <path d="M72 332 h68 M166 332 h72" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
  <path d="M92 324 l14 8 M112 324 l-12 8 M192 324 l14 8 M214 324 l-12 8" stroke="#8a6414" stroke-width="3.6"/>
  <path d="M108 160 Q58 192 48 246 L82 260 Q96 214 126 194 Z" fill="#2b3a55" stroke="${INK}" stroke-width="5"/>
  <path d="M212 160 Q254 186 262 224 L228 240 Q212 204 192 190 Z" fill="#24334e" stroke="${INK}" stroke-width="5"/>
  <path d="M66 214 q16 6 28 -2 M232 204 q14 2 24 12" fill="none" stroke="#16203c" stroke-width="4" stroke-linecap="round"/>
  <circle cx="64" cy="258" r="15" fill="#e8b98c" stroke="${INK}" stroke-width="4"/>
  <circle cx="240" cy="232" r="15" fill="#e8b98c" stroke="${INK}" stroke-width="4"/>
  <path d="M54 262 q10 6 20 2 M230 238 q10 4 20 -2" fill="none" stroke="#b8865e" stroke-width="3.4"/>
  <circle cx="160" cy="104" r="43" fill="#e8b98c" stroke="${INK}" stroke-width="5"/>
  <path d="M196 76 Q208 104 196 134 Q206 104 196 76 Z" fill="#c9976a" opacity="0.8"/>
  <path d="M118 92 Q160 70 202 92 L200 124 Q160 106 120 124 Z" fill="#14100c" opacity="0.94"/>
  ${eye(143, 109, 4.2)}${eye(179, 109, 4.2)}
  <path d="M132 96 l20 6 M190 96 l-20 6" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M144 136 Q160 142 178 134" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M128 128 q-4 12 4 20 M194 128 q4 12 -4 20" fill="none" stroke="#b8865e" stroke-width="3.4"/>
  <path d="M26 94 Q160 -2 296 94 Q160 54 26 94 Z" fill="#d9b96a" stroke="${INK}" stroke-width="5.4" stroke-linejoin="round"/>
  <path d="M26 94 Q160 54 296 94 Q160 76 26 94 Z" fill="#b8944a"/>
  <path d="M70 74 Q160 26 252 74 M104 52 Q160 24 218 52 M138 36 Q160 24 184 36" fill="none" stroke="#a8893f" stroke-width="4"/>
  <path d="M60 84 L120 40 M104 68 L146 30 M216 68 L178 30 M262 84 L204 42" stroke="#a8893f" stroke-width="3" opacity="0.75"/>
  <path d="M124 88 Q160 70 198 88 L194 106 Q160 90 128 106 Z" fill="#b83a26" stroke="${INK}" stroke-width="3.6"/>
  <path d="M196 92 q26 4 40 20 q-22 2 -38 -6 Z" fill="#b83a26" stroke="${INK}" stroke-width="3.4"/>
  ${grain(prng('ronin'), 320, 360, 26, INK, 0.07)}
</svg>`;
}

function yokaiFeatures(kind, body, accent) {
  switch (kind) {
    case 'kappa': return `<ellipse cx="160" cy="56" rx="42" ry="14" fill="#9fd8e8" stroke="${INK}" stroke-width="4"/>
      <path d="M132 52 q14 -6 28 0 q14 6 28 0" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M104 84 Q84 130 96 176 Q78 128 92 84 Z M216 84 Q236 130 224 176 Q242 128 228 84 Z" fill="#2e6b4e" stroke="${INK}" stroke-width="4"/>
      <path d="M196 246 Q274 230 290 292 Q234 322 196 298 Z" fill="#3f7a5e" stroke="${INK}" stroke-width="5"/>
      <path d="M214 258 q30 -8 52 8 M210 282 q34 -4 58 12" fill="none" stroke="#24503a" stroke-width="4"/>
      <ellipse cx="160" cy="248" rx="56" ry="58" fill="#7fae8a" stroke="${INK}" stroke-width="4.4"/>
      <path d="M112 220 Q160 202 208 220 M106 252 Q160 234 214 252 M114 284 Q160 268 206 284" fill="none" stroke="#3f6b4e" stroke-width="4.4"/>
      <path d="M134 208 v88 M160 202 v100 M186 208 v88" stroke="#3f6b4e" stroke-width="3.6" opacity="0.75"/>
      <path d="M126 116 Q160 132 194 116 L188 142 Q160 130 132 142 Z" fill="#e8d9a8" stroke="${INK}" stroke-width="3.6"/>
      <path d="M140 130 l6 12 l7 -11 M168 131 l6 11 l7 -12" fill="#f8f4e6" stroke="${INK}" stroke-width="2.2"/>`;
    case 'tanuki': return `<path d="M104 70 L86 22 L132 48 Z M216 70 L234 22 L188 48 Z" fill="${body}" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="160" cy="236" rx="58" ry="52" fill="#e8dcc0" stroke="${INK}" stroke-width="4.6"/>
      <path d="M236 286 Q306 270 300 206 Q262 236 232 240 Z" fill="${body}" stroke="${INK}" stroke-width="5"/>
      <path d="M258 252 q22 -6 36 -24" stroke="${accent}" stroke-width="11" fill="none"/>`;
    case 'wisp': return `<path d="M160 18 Q216 84 206 150 Q198 214 160 252 Q122 214 114 150 Q104 84 160 18 Z" fill="${body}" stroke="${INK}" stroke-width="5"/>
      <path d="M160 62 Q192 108 184 154 Q176 196 160 216 Q144 196 136 154 Q128 108 160 62 Z" fill="#bfe3ff" opacity="0.85"/>
      <circle cx="84" cy="120" r="13" fill="#bfe3ff" opacity="0.7"/><circle cx="240" cy="96" r="9" fill="#bfe3ff" opacity="0.7"/>`;
    case 'umbrella': return `<path d="M34 150 Q160 6 288 150 Q238 118 204 148 Q176 116 160 148 Q142 116 114 148 Q80 118 34 150 Z" fill="${body}" stroke="${INK}" stroke-width="5.4"/>
      <path d="M160 52 L70 140 M160 52 L122 142 M160 52 L202 142 M160 52 L254 140" stroke="${INK}" stroke-width="3" opacity="0.5"/>
      <path d="M160 148 V300 q0 30 -34 26" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
      <path d="M196 178 Q244 196 238 238 Q214 214 192 210 Z" fill="#d94f6a" stroke="${INK}" stroke-width="4"/>`;
    case 'longneck': return `<path d="M146 150 Q128 84 176 58 Q206 42 226 66" fill="none" stroke="${body}" stroke-width="34" stroke-linecap="round"/>
      <path d="M146 150 Q128 84 176 58 Q206 42 226 66" fill="none" stroke="${INK}" stroke-width="38" stroke-linecap="round" opacity="0.18"/>
      <circle cx="232" cy="72" r="34" fill="#f0d8ce" stroke="${INK}" stroke-width="5"/>
      <path d="M202 58 Q232 30 264 56 Q240 44 232 66 Q222 44 202 58 Z" fill="${INK}"/>
      ${eye(222, 74, 4)}<path d="M240 92 Q252 98 262 90" stroke="#b83a26" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'cat': return `<path d="M106 78 L92 18 L146 54 Z M214 78 L228 18 L174 54 Z" fill="${body}" stroke="${INK}" stroke-width="5"/>
      <path d="M110 66 L102 36 L132 56 Z M210 66 L218 36 L188 56 Z" fill="${accent}"/>
      <path d="M228 282 Q310 262 296 176 Q266 232 224 244 Z M96 286 Q26 270 34 196 Q62 244 100 250 Z" fill="${body}" stroke="${INK}" stroke-width="5"/>
      <circle cx="296" cy="168" r="15" fill="#ffb347"/><circle cx="34" cy="188" r="13" fill="#ffb347"/>`;
    case 'tengu': return `<path d="M100 84 Q16 118 30 238 Q66 196 96 208 Q76 252 96 292 Q118 224 124 150 Z" fill="#1c2a44" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M220 84 Q304 118 290 238 Q254 196 224 208 Q244 252 224 292 Q202 224 196 150 Z" fill="#16223a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${[0, 1, 2, 3].map((i) => `<path d="M${52 + i * 10} ${150 + i * 26} q26 14 52 6 M${268 - i * 10} ${150 + i * 26} q-26 14 -52 6" fill="none" stroke="#3d5a86" stroke-width="4.4" stroke-linecap="round"/>`).join('')}
      <path d="M118 196 Q160 216 202 196 L212 268 Q160 292 108 268 Z" fill="#4a2438" stroke="${INK}" stroke-width="4.4"/>
      <path d="M126 222 q34 14 68 0 M122 246 q38 14 76 0" fill="none" stroke="#7a3a54" stroke-width="4"/>
      <path d="M136 114 L184 114 L160 176 Z" fill="#d94f30" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M160 118 L160 168" stroke="#8c2b22" stroke-width="3.6"/>
      <path d="M108 70 Q160 34 212 70 L202 94 Q160 70 118 94 Z" fill="${INK}"/>
      <path d="M126 52 q10 -20 26 -26 M160 46 q2 -22 14 -32 M194 52 q-8 -20 -22 -28" fill="none" stroke="#1c2a44" stroke-width="7" stroke-linecap="round"/>
      <path d="M104 318 l-14 16 M124 322 l-6 18 M216 318 l14 16 M196 322 l6 18" stroke="#d9a441" stroke-width="6" stroke-linecap="round"/>`;
    case 'spider': return `${[0, 1, 2].map((i) => `
      <path d="M104 ${190 + i * 34} Q40 ${176 + i * 40} 22 ${240 + i * 34}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
      <path d="M216 ${190 + i * 34} Q280 ${176 + i * 40} 298 ${240 + i * 34}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>`).join('')}
      <ellipse cx="160" cy="272" rx="62" ry="48" fill="${body}" stroke="${INK}" stroke-width="5"/>
      <circle cx="160" cy="262" r="17" fill="${accent}"/>`;
    case 'imp': return `${horn(112, 66, 0.8, true)}${horn(208, 66, 0.8, false)}
      <path d="M226 282 Q292 300 300 240 L268 252 Q262 282 226 282 Z" fill="${body}" stroke="${INK}" stroke-width="5"/>
      <path d="M296 226 l14 -26 l6 30 Z" fill="${accent}" stroke="${INK}" stroke-width="3.6"/>`;
    case 'snowwoman': return `<path d="M104 62 Q160 22 216 62 Q236 150 224 236 Q196 176 160 182 Q124 176 96 236 Q84 150 104 62 Z" fill="#eef3f8" stroke="${INK}" stroke-width="5"/>
      ${grain(prng('snow'), 320, 320, 34, '#ffffff', 0.95)}`;
    case 'baku': return `<path d="M160 108 Q150 158 128 178 Q160 196 192 178 Q170 158 160 108 Z" fill="#c8a8b8" stroke="${INK}" stroke-width="4.4"/>
      <path d="M102 66 Q84 26 122 34 Q128 62 116 78 Z M218 66 Q236 26 198 34 Q192 62 204 78 Z" fill="${body}" stroke="${INK}" stroke-width="4.6"/>
      <path d="M104 52 l-14 -22 M216 52 l14 -22" stroke="${accent}" stroke-width="7" stroke-linecap="round"/>`;
    case 'fox': return `<path d="M104 80 L88 10 L148 52 Z M216 80 L232 10 L172 52 Z" fill="${body}" stroke="${INK}" stroke-width="5"/>
      <path d="M110 64 L102 32 L134 54 Z M210 64 L218 32 L186 54 Z" fill="#ffe9c9"/>
      ${[-70, -38, 0, 38, 70].map((dx, i) => `<path d="M${160 + dx * 0.7} 292 Q${160 + dx * 1.9} ${250 - Math.abs(dx)} ${160 + dx * 1.55} ${168 - Math.abs(dx) * 0.7} Q${160 + dx * 0.9} ${226 - Math.abs(dx) * 0.5} ${160 + dx * 0.45} 288 Z" fill="${i % 2 ? '#c96a36' : body}" stroke="${INK}" stroke-width="4.4"/>`).join('')}
      <path d="M128 122 Q160 142 192 122 L178 152 Q160 142 142 152 Z" fill="#ffe9c9" stroke="${INK}" stroke-width="3.6"/>`;
    case 'wall': return `<rect x="52" y="36" width="216" height="272" rx="14" fill="${body}" stroke="${INK}" stroke-width="6"/>
      ${[92, 148, 204, 260].map((y) => `<path d="M52 ${y} H268" stroke="${INK}" stroke-width="4" opacity="0.55"/>`).join('')}
      ${[110, 190].map((x) => `<path d="M${x} 36 V92 M${x + 40} 92 V148 M${x} 148 V204 M${x + 40} 204 V260" stroke="${INK}" stroke-width="4" opacity="0.55"/>`).join('')}
      ${pineBranch(258, 44, 0.55, true, '#2e5a44')}`;
    case 'skeleton': return `<path d="M104 96 Q160 60 216 96 L208 158 Q160 178 112 158 Z" fill="#f0ead8" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="132" cy="112" rx="15" ry="19" fill="${INK}"/><ellipse cx="188" cy="112" rx="15" ry="19" fill="${INK}"/>
      ${eye(132, 112, 4)}${eye(188, 112, 4)}
      <path d="M160 122 l-9 20 h18 Z" fill="${INK}"/>
      ${[0, 1, 2, 3, 4].map((i) => `<path d="M${128 + i * 16} 156 v22" stroke="${INK}" stroke-width="5"/>`).join('')}
      ${[0, 1, 2].map((i) => `<path d="M104 ${216 + i * 30} Q160 ${196 + i * 30} 216 ${216 + i * 30}" fill="none" stroke="#f0ead8" stroke-width="11"/>
        <path d="M104 ${216 + i * 30} Q160 ${196 + i * 30} 216 ${216 + i * 30}" fill="none" stroke="${INK}" stroke-width="2.6" opacity="0.5"/>`).join('')}`;
    case 'sea': return `<path d="M58 308 Q52 180 104 104 Q140 52 196 66 Q252 82 254 150 Q254 196 216 200 Q188 202 188 172 Q188 148 212 150" fill="${body}" stroke="${INK}" stroke-width="5.4"/>
      <path d="M58 308 Q160 272 264 308 L264 330 L58 330 Z" fill="${body}" stroke="${INK}" stroke-width="5"/>
      ${waves(48, 316, 230, 1, '#9fd8e8', 0.95)}
      ${[0, 1, 2, 3].map((i) => `<circle cx="${92 + i * 34}" cy="${96 - Math.sin(i * 1.4) * 22}" r="${8 - i}" fill="#e8f4f8" stroke="${INK}" stroke-width="2.4"/>`).join('')}`;
    case 'weasel': return `<path d="M108 84 L96 34 L140 62 Z M212 84 L224 34 L180 62 Z" fill="${body}" stroke="${INK}" stroke-width="4.6"/>
      <path d="M118 124 Q160 148 202 124 L186 158 Q160 146 134 158 Z" fill="#f8f4e6" stroke="${INK}" stroke-width="3.6"/>
      <path d="M84 200 L20 168 M236 200 L300 168 M84 238 L26 252 M236 238 L294 252" stroke="#dfe5ea" stroke-width="7" stroke-linecap="round"/>`;
    case 'mask': return `<path d="M96 44 Q160 16 224 44 Q238 140 196 196 Q160 232 124 196 Q82 140 96 44 Z" fill="${body}" stroke="${INK}" stroke-width="5.4"/>
      ${horn(112, 52, 0.9, true, '#e3dcc8')}${horn(208, 52, 0.9, false, '#e3dcc8')}
      <path d="M112 104 Q132 88 150 102 M208 104 Q188 88 170 102" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M124 168 Q160 140 196 168 Q182 196 160 192 Q138 196 124 168 Z" fill="${INK}"/>
      ${[0, 1, 2, 3].map((i) => `<path d="M${136 + i * 16} 160 l6 18 l6 -18 Z" fill="#f8f4e6"/>`).join('')}`;
    case 'wheel': return `<circle cx="160" cy="176" r="118" fill="none" stroke="${body}" stroke-width="30"/>
      <circle cx="160" cy="176" r="118" fill="none" stroke="${INK}" stroke-width="34" opacity="0.16"/>
      ${Array.from({ length: 8 }, (_, i) => {
        const a = i * Math.PI / 4;
        return `<path d="M160 176 L ${160 + Math.cos(a) * 104} ${176 + Math.sin(a) * 104}" stroke="#6b4423" stroke-width="11"/>`;
      }).join('')}
      <circle cx="160" cy="176" r="52" fill="#e8b98c" stroke="${INK}" stroke-width="5"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => {
        const a = i * Math.PI / 3 + 0.4;
        return `<path d="M ${160 + Math.cos(a) * 126} ${176 + Math.sin(a) * 126} q ${Math.cos(a) * 26} ${Math.sin(a) * 26 - 18} ${Math.cos(a) * 40} ${Math.sin(a) * 40 - 34}" fill="none" stroke="#ffb347" stroke-width="9" stroke-linecap="round"/>`;
      }).join('')}`;
    case 'giant': return `<path d="M84 130 Q20 190 34 292 L84 300 Q92 220 118 186 Z M236 130 Q300 190 286 292 L236 300 Q228 220 202 186 Z" fill="${body}" stroke="${INK}" stroke-width="5.4"/>
      ${pineBranch(96, 66, 0.6, false, '#2e5a44')}${pineBranch(224, 60, 0.52, true, '#35684c')}
      <path d="M118 128 Q160 148 202 128 L192 160 Q160 146 128 160 Z" fill="#5a6b4a" stroke="${INK}" stroke-width="4"/>`;
    case 'oni': case 'boss': return `${horn(100, 80, 1.22, true)}${horn(220, 80, 1.22, false)}
      <path d="M84 40 q14 6 24 18 M236 40 q-14 6 -24 18 M92 24 q16 4 26 16 M228 24 q-16 4 -26 16" fill="none" stroke="#b8944a" stroke-width="4" stroke-linecap="round"/>
      <path d="M96 78 L112 30 L132 62 L152 22 L168 58 L190 26 L202 62 L222 34 L226 80 Q160 44 96 78 Z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M104 96 Q88 140 100 184 Q84 132 92 96 Z M216 96 Q232 140 220 184 Q236 132 228 96 Z" fill="${INK}"/>
      ${eye(160, 72, 5)}
      <path d="M118 84 l30 10 M202 84 l-30 10" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <path d="M146 112 q14 10 28 0 q-4 14 -14 14 q-10 0 -14 -14 Z" fill="#8c2b22" stroke="${INK}" stroke-width="3.4"/>
      <circle cx="160" cy="128" r="7" fill="none" stroke="#d9a441" stroke-width="3.6"/>
      <path d="M116 140 Q160 120 204 140 Q196 178 160 176 Q124 178 116 140 Z" fill="#5e1a12" stroke="${INK}" stroke-width="4.4"/>
      <path d="M126 142 l8 26 l9 -24 M152 146 l7 20 l8 -20 M182 143 l8 24 l9 -25" fill="#f8f4e6" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M134 172 l7 -18 l8 17 M174 172 l7 -17 l8 18" fill="#f8f4e6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M112 196 Q160 232 208 196" fill="none" stroke="#3a2a1a" stroke-width="5"/>
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = Math.PI * (0.18 + i * 0.107);
        return `<circle cx="${(160 + Math.cos(a) * 52).toFixed(0)}" cy="${(196 + Math.sin(a) * 34).toFixed(0)}" r="7.5" fill="#e8dcc0" stroke="${INK}" stroke-width="2.6"/>`;
      }).join('')}
      <path d="M116 232 Q138 218 158 232 M162 232 Q182 218 204 232 M160 238 v44 M132 262 h56 M136 286 h48" fill="none" stroke="#5e1a12" stroke-width="4.4" stroke-linecap="round" opacity="0.75"/>
      <path d="M104 300 Q160 282 216 300 L224 332 Q196 316 176 330 Q160 314 144 330 Q124 316 96 332 Z" fill="#d9a441" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>
      <path d="M118 302 l14 18 M150 296 l12 20 M186 298 l12 18" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M228 188 L306 272 L272 302 L200 220 Z" fill="#6b4423" stroke="${INK}" stroke-width="5.4" stroke-linejoin="round"/>
      <path d="M228 188 L306 272 L292 284 L216 202 Z" fill="#8a5c30"/>
      ${[0, 1, 2, 3, 4].map((i) => `<path d="M${246 + i * 14} ${222 + i * 14} l16 -10 l-4 18 Z" fill="#c8ccd2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`).join('')}
      <path d="M214 206 l18 14 M206 218 l18 14" stroke="#3a2a1a" stroke-width="5"/>`;
    default: return '';
  }
}

export function yokaiSVG(enemy, phase = 1) {
  const { kind, body, accent } = enemy;
  const boss = kind === 'boss';
  const noBody = ['wisp', 'umbrella', 'wall', 'wheel', 'sea', 'mask'].includes(kind);
  const rand = prng(enemy.defId || enemy.name);
  // The boss looms: whole figure scaled up inside its frame, against a
  // paper moon that is visibly tearing — jagged rip, crack lines, and in
  // phase 2 a blood-red disc with flame wisps licking off the rim.
  const halo = boss ? `
    <circle cx="160" cy="146" r="152" fill="none" stroke="${phase === 2 ? '#ff7a4d' : '#f6e7c8'}" stroke-width="3" opacity="0.5"/>
    <circle cx="160" cy="146" r="140" fill="${phase === 2 ? '#c0392b' : '#f6e7c8'}" stroke="${INK}" stroke-width="6"/>
    <circle cx="104" cy="92" r="18" fill="${phase === 2 ? '#a02c22' : '#e3d2a8'}"/>
    <circle cx="226" cy="206" r="13" fill="${phase === 2 ? '#a02c22' : '#e3d2a8'}"/>
    <path d="M238 34 L214 84 L244 96 L206 146 L238 158 L198 214" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round" opacity="0.8"/>
    <path d="M52 84 L92 116 L66 140 L104 176" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" opacity="0.65"/>
    <path d="M268 120 q34 26 26 74 q-16 -34 -38 -44 q22 -8 12 -30 Z" fill="${phase === 2 ? '#8c1f16' : '#e9d9b4'}" stroke="${INK}" stroke-width="3.6"/>
    ${phase === 2 ? [0, 1, 2, 3, 4, 5].map((i) => {
      const a = i * Math.PI / 3 + 0.5;
      const x = 160 + Math.cos(a) * 146, y = 146 + Math.sin(a) * 146;
      return `<path d="M ${x.toFixed(0)} ${y.toFixed(0)} q ${(Math.cos(a) * 30).toFixed(0)} ${(Math.sin(a) * 30 - 22).toFixed(0)} ${(Math.cos(a) * 46).toFixed(0)} ${(Math.sin(a) * 46 - 44).toFixed(0)}" fill="none" stroke="#ffb347" stroke-width="8" stroke-linecap="round" opacity="0.85"/>`;
    }).join('') : ''}` : '';
  const figure = `
  ${noBody ? '' : `<path d="M104 148 Q160 124 216 148 L240 318 Q196 298 160 320 Q124 298 80 318 Z" fill="${body}" stroke="${INK}" stroke-width="5.6" stroke-linejoin="round"/>
    <path d="M186 136 Q206 140 216 148 L240 318 Q214 306 192 310 Q206 220 186 136 Z" fill="${INK}" opacity="0.24"/>
    <path d="M104 148 Q160 124 216 148 L224 214 Q160 192 96 214 Z" fill="${accent}" opacity="0.32"/>
    <path d="M98 226 Q160 248 222 226 L228 256 Q160 278 92 256 Z" fill="${INK}" opacity="0.3"/>
    <path d="M108 168 Q58 204 50 262 L84 272 Q96 224 126 200 Z" fill="${body}" stroke="${INK}" stroke-width="5"/>
    <path d="M212 168 Q262 204 270 262 L236 272 Q224 224 194 200 Z" fill="${body}" stroke="${INK}" stroke-width="5"/>
    <path d="M212 168 Q262 204 270 262 L252 267 Q240 208 212 168 Z" fill="${INK}" opacity="0.22"/>
    ${[0, 1, 2].map((i) => `<path d="M${56 + i * 13} 266 l-6 24 l14 -8 Z M${240 + i * 13} 266 l8 24 l-14 -10 Z" fill="#f8f4e6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`).join('')}
    <circle cx="160" cy="98" r="54" fill="${kind === 'snowwoman' || kind === 'longneck' ? '#f0e2da' : body}" stroke="${INK}" stroke-width="5.6"/>
    <path d="M196 58 Q216 98 198 140 Q214 98 196 58 Z" fill="${INK}" opacity="0.2"/>`}
  ${yokaiFeatures(kind, body, accent)}
  ${['tanuki', 'cat', 'fox', 'imp', 'giant', 'weasel', 'baku', 'snowwoman'].includes(kind) ?
    `<path d="M132 126 Q160 146 188 126 Q180 150 160 150 Q140 150 132 126 Z" fill="#4a1a12" stroke="${INK}" stroke-width="3.6"/>
     <path d="M140 132 l6 13 l7 -12 M168 133 l6 12 l7 -13" fill="#f8f4e6" stroke="${INK}" stroke-width="2"/>` : ''}
  ${['wisp', 'umbrella', 'wall', 'wheel', 'sea', 'mask', 'skeleton', 'longneck'].includes(kind) ? '' :
    `${eye(138, 96, boss ? 6.4 : 5.4)}${eye(184, 96, boss ? 6.4 : 5.4)}
     <path d="M120 74 Q138 62 154 72 M168 72 Q184 62 202 74" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/>`}
  ${kind === 'umbrella' ? eye(160, 104, 13) : ''}
  ${kind === 'wall' ? `${eye(126, 130, 7)}${eye(194, 130, 7)}
    <path d="M118 216 Q160 192 202 216" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` : ''}
  ${kind === 'wheel' ? `${eye(140, 164, 5)}${eye(182, 164, 5)}
    <path d="M136 202 Q160 188 186 202" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` : ''}
  ${kind === 'sea' ? `${eye(196, 108, 6)}<path d="M196 140 Q226 132 240 148" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` : ''}
  ${kind === 'wisp' ? `${eye(142, 138, 5)}${eye(180, 138, 5)}
    <ellipse cx="161" cy="172" rx="10" ry="15" fill="${INK}"/>` : ''}
  ${kind === 'mask' ? `${eye(132, 116, 5)}${eye(188, 116, 5)}` : ''}`;
  return `<svg viewBox="0 0 320 360" aria-label="${enemy.name}">
  ${halo}
  <ellipse cx="160" cy="342" rx="112" ry="14" fill="${INK}" opacity="0.26"/>
  ${boss ? `<g transform="translate(-20 -6) scale(1.1)">${figure}</g>` : figure}
  ${grain(rand, 320, 360, 34, INK, 0.06)}
</svg>`;
}
