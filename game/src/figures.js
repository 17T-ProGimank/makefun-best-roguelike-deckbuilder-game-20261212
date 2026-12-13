// figures.js — hand-drawn inline SVG characters: the brass gardener,
// eighteen pest-machine silhouettes, two elites and the Thorn Engine.
// Gradients, rim light and drop shadows keep them off the flat look.
const gear = (cx, cy, r, fill, op = 1) => {
  let teeth = '';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    teeth += `<rect x="${cx - r * 0.16}" y="${cy - r * 1.22}" width="${r * 0.32}" height="${r * 0.42}" rx="${r * 0.08}" fill="${fill}" transform="rotate(${a * 180 / Math.PI} ${cx} ${cy})"/>`;
  }
  return `<g opacity="${op}">${teeth}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.42}" fill="#10241d"/></g>`;
};
const eye = (cx, cy, r, color = '#ffd76a') =>
  `<circle cx="${cx}" cy="${cy}" r="${r * 1.9}" fill="${color}" opacity="0.25"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.45}" fill="#20130a"/>`;
const legs = (pts, color, w = 9) =>
  pts.map(p => `<path d="M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${p[4]} ${p[5]}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');

export function heroSVG() {
  return `<svg viewBox="0 0 300 340" class="figure hero-fig" aria-label="The brass gardener">
  <defs>
    <linearGradient id="coat" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1d6a55"/><stop offset="0.6" stop-color="#0f4636"/><stop offset="1" stop-color="#082a20"/>
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe1a0"/><stop offset="0.5" stop-color="#c9973f"/><stop offset="1" stop-color="#7c5518"/>
    </linearGradient>
    <radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff0bc"/><stop offset="1" stop-color="#ff9a3c"/>
    </radialGradient>
  </defs>
  <ellipse cx="150" cy="326" rx="92" ry="14" fill="#000" opacity="0.45"/>
  <path d="M118 210 L104 318 L132 318 L142 236 Z" fill="#26343a"/>
  <path d="M172 210 L196 318 L224 318 L196 228 Z" fill="#1b272c"/>
  <path d="M96 318 h44 l6 12 h-56 Z" fill="#3a2a18"/><path d="M188 318 h44 l8 12 h-58 Z" fill="#3a2a18"/>
  <path d="M96 96 Q150 70 204 96 L222 238 Q150 262 78 238 Z" fill="url(#coat)"/>
  <path d="M96 96 Q150 70 204 96 L210 150 Q150 128 90 150 Z" fill="#2a8567" opacity="0.65"/>
  <path d="M146 92 L154 92 L158 246 L142 246 Z" fill="#f3e5c3"/>
  <circle cx="150" cy="128" r="6" fill="url(#brass)"/><circle cx="150" cy="158" r="6" fill="url(#brass)"/>
  <circle cx="150" cy="188" r="6" fill="url(#brass)"/>
  <rect x="84" y="216" width="132" height="17" rx="6" fill="#4a3319"/>
  <rect x="134" y="213" width="32" height="23" rx="5" fill="url(#brass)"/>
  ${gear(112, 178, 17, '#c9973f', 0.9)}
  <path d="M98 104 Q52 140 44 196 L72 206 Q84 158 112 132 Z" fill="url(#coat)"/>
  <circle cx="56" cy="204" r="15" fill="url(#brass)"/>
  <path d="M44 196 q-16 30 4 52" stroke="#7c5518" stroke-width="7" fill="none"/>
  <rect x="34" y="244" width="30" height="38" rx="7" fill="#2c2114" stroke="#c9973f" stroke-width="3"/>
  <circle cx="49" cy="263" r="11" fill="url(#lamp)"/>
  <circle cx="49" cy="263" r="24" fill="#ffca7a" opacity="0.22"/>
  <path d="M202 104 Q252 128 262 168 L236 184 Q222 146 190 130 Z" fill="url(#coat)"/>
  <circle cx="252" cy="178" r="15" fill="url(#brass)"/>
  <g transform="rotate(-18 252 178)">
    <path d="M252 178 L316 108 q10 26 -8 44 L264 196 Z" fill="#d9e4e6" stroke="#7d9296" stroke-width="3"/>
    <path d="M252 178 L300 196 q-24 16 -44 4 L240 190 Z" fill="#aebfc2" stroke="#7d9296" stroke-width="3"/>
    <circle cx="254" cy="182" r="8" fill="url(#brass)"/>
  </g>
  <circle cx="150" cy="66" r="34" fill="url(#brass)"/>
  <path d="M118 60 Q150 30 182 60 L182 78 Q150 62 118 78 Z" fill="#8a6420"/>
  ${eye(138, 68, 6, '#8ef2d2')}${eye(164, 68, 6, '#8ef2d2')}
  <path d="M136 88 q14 8 28 0" stroke="#5c3f10" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M96 44 Q150 8 204 44 L216 56 Q150 34 84 56 Z" fill="#0f4636"/>
  <rect x="122" y="6" width="56" height="36" rx="9" fill="#155c47"/>
  <rect x="122" y="32" width="56" height="9" fill="#c9973f"/>
  <path d="M178 14 q26 -14 34 6 q-20 12 -34 -6" fill="#2a8567"/>
  <circle cx="150" cy="102" r="10" fill="#ff6b4a"/><circle cx="150" cy="102" r="4" fill="#ffd76a"/>
  <path d="M96 96 Q78 170 84 236" stroke="#ffe9b0" stroke-width="4" fill="none" opacity="0.5"/>
</svg>`;
}

// One silhouette per pest-machine kind. `h` is the body hue.
function body(art, h) {
  const main = `hsl(${h} 48% 30%)`, dark = `hsl(${h} 52% 16%)`, lite = `hsl(${h} 62% 50%)`;
  const brass = '#c9973f', iron = '#3c4a4f';
  switch (art) {
    case 'aphid': return `
      ${legs([[120,210,84,252,66,292],[180,210,216,252,234,292],[104,190,58,214,38,254],[196,190,242,214,262,254]], dark)}
      <ellipse cx="150" cy="168" rx="72" ry="62" fill="${main}"/>
      <ellipse cx="124" cy="138" rx="38" ry="24" fill="${lite}" opacity="0.55"/>
      <path d="M96 130 q54 26 108 0 M92 168 q58 28 116 0 M100 206 q50 22 100 0" stroke="${dark}" stroke-width="7" fill="none"/>
      <circle cx="150" cy="96" r="34" fill="${dark}"/>${eye(136,92,7)}${eye(166,92,7)}
      <path d="M132 68 q-24 -34 -52 -36 M168 68 q24 -34 52 -36" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>
      ${gear(150,176,20,brass)}`;
    case 'mite': return `
      ${legs([[110,200,66,238,48,284],[190,200,234,238,252,284],[96,172,44,188,24,228],[204,172,256,188,276,228],[124,222,96,262,88,296],[176,222,204,262,212,296]], dark, 8)}
      <circle cx="150" cy="168" r="66" fill="${main}"/>
      <circle cx="126" cy="140" r="30" fill="${lite}" opacity="0.5"/>
      ${gear(150,168,34,iron)}${gear(150,168,18,brass)}
      ${eye(118,116,8,'#ff8a5c')}${eye(182,116,8,'#ff8a5c')}
      <path d="M124 226 l10 26 M150 232 l0 28 M176 226 l-10 26" stroke="#e8e2d0" stroke-width="7" stroke-linecap="round"/>`;
    case 'wasp': case 'hornet': case 'queen': return `
      <ellipse cx="96" cy="104" rx="72" ry="26" fill="#cfe8e2" opacity="0.5" transform="rotate(-32 96 104)"/>
      <ellipse cx="206" cy="104" rx="72" ry="26" fill="#cfe8e2" opacity="0.5" transform="rotate(32 206 104)"/>
      ${legs([[124,214,92,258,78,296],[176,214,208,258,222,296],[110,196,66,224,50,262],[190,196,234,224,250,262]], dark, 8)}
      <path d="M150 84 Q206 120 198 190 Q192 248 150 288 Q108 248 102 190 Q94 120 150 84Z" fill="${main}"/>
      <path d="M104 150 q46 20 92 0 M106 192 q44 18 88 0 M118 232 q32 14 64 0" stroke="#20180c" stroke-width="15" fill="none"/>
      <path d="M150 288 l-9 34 h18 Z" fill="#e8e2d0"/>
      <circle cx="150" cy="84" r="36" fill="${dark}"/>${eye(134,80,8,'#ff5a3c')}${eye(168,80,8,'#ff5a3c')}
      <path d="M130 56 q-30 -30 -58 -28 M170 56 q30 -30 58 -28" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>
      ${art === 'queen' ? `<path d="M116 52 l12 -34 22 24 22 -24 12 34 q-34 14 -68 0Z" fill="${brass}"/>${gear(150,168,22,brass)}` : gear(150,168,16,brass,0.85)}`;
    case 'beetle': case 'rhino': return `
      ${legs([[104,222,64,258,48,296],[196,222,236,258,252,296],[92,196,42,214,24,252],[208,196,258,214,276,252]], dark, 11)}
      <path d="M62 236 Q54 110 150 92 Q246 110 238 236 Q150 262 62 236Z" fill="${main}"/>
      <path d="M150 92 L150 248" stroke="${dark}" stroke-width="7"/>
      <path d="M78 150 q36 20 66 8 M222 150 q-36 20 -66 8 M82 198 q34 16 62 6 M218 198 q-34 16 -62 6" stroke="${dark}" stroke-width="6" fill="none"/>
      <ellipse cx="112" cy="128" rx="34" ry="18" fill="${lite}" opacity="0.55" transform="rotate(-18 112 128)"/>
      <circle cx="150" cy="92" r="32" fill="${dark}"/>${eye(134,88,7)}${eye(168,88,7)}
      ${art === 'rhino'
        ? `<path d="M150 66 Q146 6 178 -8 Q168 40 162 70Z" fill="#e8e2d0"/><path d="M128 74 Q104 34 76 30 Q104 62 118 82Z" fill="#cfc6ae"/>`
        : `<path d="M126 68 q-26 -26 -52 -24 M174 68 q26 -26 52 -24" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>`}
      <rect x="128" y="150" width="44" height="52" rx="10" fill="${iron}"/><circle cx="150" cy="176" r="14" fill="#ff9a3c"/><circle cx="150" cy="176" r="26" fill="#ff9a3c" opacity="0.25"/>`;
    case 'moth': case 'bat': return `
      <path d="M146 130 Q40 40 14 130 Q60 150 44 210 Q96 216 142 186Z" fill="${main}"/>
      <path d="M154 130 Q260 40 286 130 Q240 150 256 210 Q204 216 158 186Z" fill="${main}"/>
      <circle cx="82" cy="140" r="24" fill="${lite}" opacity="0.8"/><circle cx="82" cy="140" r="11" fill="${dark}"/>
      <circle cx="218" cy="140" r="24" fill="${lite}" opacity="0.8"/><circle cx="218" cy="140" r="11" fill="${dark}"/>
      <ellipse cx="150" cy="178" rx="36" ry="78" fill="${dark}"/>
      <path d="M122 150 q28 14 56 0 M120 190 q30 14 60 0 M126 228 q24 12 48 0" stroke="${lite}" stroke-width="6" fill="none" opacity="0.7"/>
      <circle cx="150" cy="98" r="30" fill="${dark}"/>
      ${art === 'bat'
        ? `<path d="M126 78 l-8 -34 30 20 M174 78 l8 -34 -30 20" fill="${dark}"/>${eye(138,96,6,'#ff5a3c')}${eye(164,96,6,'#ff5a3c')}<path d="M138 116 l6 14 6 -14 6 14 6 -14" stroke="#fff" stroke-width="4" fill="none"/>`
        : `<path d="M134 74 q-34 -40 -66 -38 M166 74 q34 -40 66 -38" stroke="${lite}" stroke-width="6" fill="none" stroke-linecap="round"/>${eye(138,96,7)}${eye(164,96,7)}<circle cx="150" cy="140" r="13" fill="#ffe9b0"/><circle cx="150" cy="140" r="30" fill="#ffe9b0" opacity="0.3"/>`}
      ${legs([[132,244,112,278,104,300],[168,244,188,278,196,300]], dark, 8)}`;
    case 'snail': return `
      <path d="M36 272 Q36 226 96 222 L226 222 Q268 222 268 256 Q268 282 226 282 L70 282 Q36 282 36 272Z" fill="${main}"/>
      <circle cx="138" cy="160" r="88" fill="${dark}"/>
      <circle cx="138" cy="160" r="66" fill="${main}"/>
      <circle cx="138" cy="160" r="44" fill="${lite}" opacity="0.75"/>
      <circle cx="138" cy="160" r="24" fill="${dark}"/>
      ${gear(138,160,15,brass)}
      <path d="M216 226 Q226 160 206 118" stroke="${main}" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="M196 124 q-14 -36 -40 -44 M216 118 q4 -38 -14 -58" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${eye(152,76,8)}${eye(200,56,8)}
      <rect x="222" y="196" width="62" height="20" rx="9" fill="${iron}"/>
      <circle cx="284" cy="206" r="13" fill="${iron}"/><circle cx="284" cy="206" r="6" fill="#ff5a3c"/>`;
    case 'spider': return `
      ${legs([[112,168,52,120,26,180],[104,196,36,196,14,248],[116,224,64,262,54,300],[188,168,248,120,274,180],[196,196,264,196,286,248],[184,224,236,262,246,300]], dark, 10)}
      <ellipse cx="150" cy="196" rx="64" ry="58" fill="${main}"/>
      <ellipse cx="126" cy="168" rx="30" ry="18" fill="${lite}" opacity="0.5"/>
      ${gear(150,200,24,brass)}
      <circle cx="150" cy="122" r="38" fill="${dark}"/>
      ${eye(128,114,8,'#ff5a3c')}${eye(150,104,9,'#ff5a3c')}${eye(174,114,8,'#ff5a3c')}
      <path d="M128 146 l8 24 M172 146 l-8 24" stroke="#e8e2d0" stroke-width="8" stroke-linecap="round"/>
      <path d="M150 84 L150 20" stroke="rgba(220,240,230,0.55)" stroke-width="3"/>`;
    case 'mantis': return `
      ${legs([[136,232,104,272,92,302],[164,232,196,272,208,302],[126,206,76,236,58,276],[174,206,224,236,242,276]], dark, 9)}
      <path d="M150 96 Q182 160 172 246 Q150 262 128 246 Q118 160 150 96Z" fill="${main}"/>
      <path d="M132 150 q18 12 36 0 M130 190 q20 12 40 0 M134 226 q16 10 32 0" stroke="${dark}" stroke-width="6" fill="none"/>
      <path d="M130 128 Q66 108 44 52 Q96 62 124 104Z" fill="${lite}"/>
      <path d="M170 128 Q234 108 256 52 Q204 62 176 104Z" fill="${lite}"/>
      <path d="M52 66 l14 22 M70 76 l12 20 M248 66 l-14 22 M230 76 l-12 20" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>
      <path d="M150 96 L118 44 Q150 22 182 44Z" fill="${dark}"/>
      ${eye(132,58,10,'#b6ff7a')}${eye(170,58,10,'#b6ff7a')}
      <path d="M134 30 q-22 -26 -48 -28 M166 30 q22 -26 48 -28" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${gear(150,182,17,brass)}`;
    case 'caterpillar': case 'centipede': return `
      ${[0,1,2,3,4].map(i => `<circle cx="${62 + i * 44}" cy="${216 - Math.sin(i * 0.9) * 34}" r="${40 - Math.abs(i - 2) * 4}" fill="${i % 2 ? main : lite}"/>`).join('')}
      ${[0,1,2,3,4].map(i => `<path d="M${52 + i * 44} 248 l-8 34 M${74 + i * 44} 248 l8 34" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>`).join('')}
      <circle cx="248" cy="176" r="36" fill="${dark}"/>${eye(238,168,7)}${eye(262,168,7)}
      <path d="M232 146 q-18 -30 -44 -34 M258 142 q8 -34 -8 -54" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>
      ${art === 'centipede' ? `<path d="M40 200 q-30 -14 -34 -44 l26 10 q4 20 22 26Z" fill="${dark}"/>${gear(150,196,20,iron)}` : gear(128,196,17,brass)}
      <path d="M84 176 q10 14 0 28 M128 168 q10 14 0 28 M172 176 q10 14 0 28" stroke="${dark}" stroke-width="6" fill="none" opacity="0.6"/>`;
    case 'dragonfly': return `
      <ellipse cx="82" cy="96" rx="82" ry="20" fill="#bfe6f2" opacity="0.55" transform="rotate(-24 82 96)"/>
      <ellipse cx="218" cy="96" rx="82" ry="20" fill="#bfe6f2" opacity="0.55" transform="rotate(24 218 96)"/>
      <ellipse cx="92" cy="150" rx="66" ry="16" fill="#bfe6f2" opacity="0.4" transform="rotate(-10 92 150)"/>
      <ellipse cx="208" cy="150" rx="66" ry="16" fill="#bfe6f2" opacity="0.4" transform="rotate(10 208 150)"/>
      <path d="M150 92 Q170 170 158 292 Q150 306 142 292 Q130 170 150 92Z" fill="${main}"/>
      <path d="M136 150 q14 10 28 0 M134 196 q16 10 32 0 M138 242 q12 8 24 0" stroke="${dark}" stroke-width="6" fill="none"/>
      <circle cx="150" cy="84" r="34" fill="${dark}"/>
      <ellipse cx="128" cy="78" rx="17" ry="21" fill="${lite}"/><ellipse cx="174" cy="78" rx="17" ry="21" fill="${lite}"/>
      ${eye(128,78,6,'#0c2a33')}${eye(174,78,6,'#0c2a33')}
      ${legs([[134,180,96,224,84,262],[166,180,204,224,216,262]], dark, 8)}`;
    case 'scorpion': return `
      ${legs([[104,224,60,256,44,294],[196,224,240,256,256,294],[94,198,40,214,22,250],[206,198,260,214,278,250]], dark, 10)}
      <ellipse cx="150" cy="204" rx="76" ry="52" fill="${main}"/>
      <path d="M96 182 q54 24 108 0 M94 216 q56 24 112 0" stroke="${dark}" stroke-width="7" fill="none"/>
      <path d="M214 176 Q268 130 244 62" stroke="${main}" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="M244 62 q-30 -34 -62 -26 q26 30 34 52Z" fill="${lite}"/>
      <path d="M84 176 Q30 150 26 104 Q66 116 92 148Z" fill="${main}"/>
      <path d="M216 176 Q270 150 274 104 Q234 116 208 148Z" fill="${main}"/>
      <circle cx="150" cy="152" r="30" fill="${dark}"/>${eye(136,148,7,'#ff5a3c')}${eye(166,148,7,'#ff5a3c')}
      ${gear(150,208,19,brass)}`;
    case 'fungus': return `
      <path d="M118 292 Q112 210 128 160 L172 160 Q188 210 182 292Z" fill="#d8cbb2"/>
      <path d="M34 168 Q46 66 150 58 Q254 66 266 168 Q150 202 34 168Z" fill="${main}"/>
      <circle cx="96" cy="112" r="20" fill="${lite}" opacity="0.85"/><circle cx="196" cy="96" r="15" fill="${lite}" opacity="0.85"/>
      <circle cx="150" cy="138" r="12" fill="${lite}" opacity="0.85"/><circle cx="64" cy="148" r="10" fill="${lite}" opacity="0.7"/>
      <path d="M52 176 q98 30 196 0" stroke="${dark}" stroke-width="8" fill="none"/>
      ${eye(132,206,8,'#c9a2ff')}${eye(170,206,8,'#c9a2ff')}
      <path d="M132 240 q18 12 36 0" stroke="#6b5a40" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${gear(150,262,16,brass,0.9)}
      <circle cx="66" cy="230" r="7" fill="#c9a2ff" opacity="0.7"/><circle cx="238" cy="214" r="9" fill="#c9a2ff" opacity="0.6"/>
      <circle cx="216" cy="262" r="6" fill="#c9a2ff" opacity="0.7"/>`;
    case 'crab': return `
      ${legs([[96,226,50,252,30,292],[204,226,250,252,270,292],[88,200,34,208,14,244],[212,200,266,208,286,244]], dark, 11)}
      <path d="M52 222 Q44 128 150 118 Q256 128 248 222 Q150 252 52 222Z" fill="${main}"/>
      <path d="M76 168 q74 30 148 0 M84 202 q66 24 132 0" stroke="${dark}" stroke-width="7" fill="none"/>
      <ellipse cx="112" cy="146" rx="32" ry="15" fill="${lite}" opacity="0.55"/>
      <path d="M70 150 Q14 132 12 74 Q58 82 78 122Z" fill="${lite}"/>
      <path d="M230 150 Q286 132 288 74 Q242 82 222 122Z" fill="${lite}"/>
      <path d="M132 122 l-6 -34 M168 122 l6 -34" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>
      ${eye(124,82,9)}${eye(178,82,9)}
      <rect x="122" y="176" width="56" height="40" rx="10" fill="${iron}"/>
      <circle cx="150" cy="196" r="12" fill="#7ae2ff"/><circle cx="150" cy="196" r="24" fill="#7ae2ff" opacity="0.25"/>`;
    case 'owl': return `
      <path d="M92 130 Q34 170 44 258 Q84 246 104 196Z" fill="${main}"/>
      <path d="M208 130 Q266 170 256 258 Q216 246 196 196Z" fill="${main}"/>
      <path d="M88 104 Q150 66 212 104 L222 252 Q150 284 78 252Z" fill="${main}"/>
      <ellipse cx="150" cy="206" rx="46" ry="52" fill="#e9dcbc"/>
      <path d="M118 186 q32 16 64 0 M116 218 q34 16 68 0" stroke="${dark}" stroke-width="6" fill="none" opacity="0.55"/>
      <circle cx="150" cy="112" r="52" fill="${dark}"/>
      <circle cx="126" cy="108" r="24" fill="#f3e5c3"/><circle cx="176" cy="108" r="24" fill="#f3e5c3"/>
      ${eye(126,108,9,'#ffb03c')}${eye(176,108,9,'#ffb03c')}
      <path d="M140 132 l10 16 10 -16Z" fill="#e08a2e"/>
      <path d="M104 74 l-14 -34 38 16 M196 74 l14 -34 -38 16" fill="${dark}"/>
      ${gear(150,206,19,brass)}
      <path d="M118 272 l-8 22 M150 278 l0 22 M182 272 l8 22" stroke="#e08a2e" stroke-width="8" stroke-linecap="round"/>`;
    case 'stag': return `
      ${legs([[116,226,96,272,92,302],[184,226,204,272,208,302]], dark, 13)}
      <path d="M76 236 Q70 128 150 112 Q230 128 224 236 Q150 260 76 236Z" fill="${main}"/>
      <path d="M92 168 q58 26 116 0 M96 206 q54 22 108 0" stroke="${dark}" stroke-width="7" fill="none"/>
      <ellipse cx="116" cy="140" rx="30" ry="15" fill="${lite}" opacity="0.5"/>
      <path d="M122 62 Q84 10 34 16 Q70 34 74 66 M178 62 Q216 10 266 16 Q230 34 226 66" stroke="#e8e2d0" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M84 40 l-26 -22 M216 40 l26 -22" stroke="#e8e2d0" stroke-width="8" stroke-linecap="round"/>
      <path d="M150 116 L116 62 Q150 40 184 62Z" fill="${dark}"/>
      ${eye(132,76,8,'#b6ff7a')}${eye(170,76,8,'#b6ff7a')}
      <ellipse cx="150" cy="108" rx="17" ry="12" fill="#20180c"/>
      ${gear(150,190,24,brass)}
      <path d="M84 128 q-30 40 -18 92 M216 128 q30 40 18 92" stroke="${lite}" stroke-width="7" fill="none" opacity="0.7"/>`;
    default: return `<ellipse cx="150" cy="180" rx="80" ry="70" fill="${main}"/>${eye(150,150,10)}`;
  }
}

export function enemySVG(enemy) {
  const def = enemy.def || enemy;
  if (def.art === 'boss') return bossSVG(enemy.phase || 1);
  return `<svg viewBox="0 0 300 320" class="figure enemy-fig" aria-label="${def.name}">
    <ellipse cx="150" cy="306" rx="96" ry="13" fill="#000" opacity="0.45"/>
    ${body(def.art, def.hue)}
  </svg>`;
}

// The Thorn Engine: a furnace-hearted iron colossus wearing a crown of
// pruning shears. Phase 2 cracks the core open and lights the embers.
export function bossSVG(phase = 1) {
  const p2 = phase === 2;
  return `<svg viewBox="0 0 560 500" class="figure boss-fig" aria-label="The Thorn Engine">
  <defs>
    <linearGradient id="ironplate" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5a4a52"/><stop offset="0.45" stop-color="#33262e"/><stop offset="1" stop-color="#170f16"/>
    </linearGradient>
    <radialGradient id="furnace" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff3c4"/><stop offset="0.4" stop-color="#ffab3c"/>
      <stop offset="0.8" stop-color="#e33d12"/><stop offset="1" stop-color="#7a1404"/>
    </radialGradient>
  </defs>
  <ellipse cx="280" cy="478" rx="220" ry="20" fill="#000" opacity="0.55"/>
  <path d="M150 470 Q120 380 168 322 L226 340 Q196 410 214 470Z" fill="#241820"/>
  <path d="M410 470 Q440 380 392 322 L334 340 Q364 410 346 470Z" fill="#241820"/>
  <path d="M120 470 q60 -26 118 0 l8 16 h-134Z" fill="#171017"/>
  <path d="M322 470 q60 -26 118 0 l8 16 h-134Z" fill="#171017"/>
  <path d="M96 356 Q60 240 128 168 L196 196 Q150 276 168 366Z" fill="url(#ironplate)"/>
  <path d="M464 356 Q500 240 432 168 L364 196 Q410 276 392 366Z" fill="url(#ironplate)"/>
  <g>
    <path d="M104 360 Q30 396 8 470 Q74 448 118 404Z" fill="#c9d4d6" stroke="#6d7f83" stroke-width="4"/>
    <path d="M118 386 Q52 380 6 420 Q70 424 122 414Z" fill="#93a7ab" stroke="#6d7f83" stroke-width="4"/>
    <circle cx="112" cy="392" r="15" fill="#c9973f"/>
    <path d="M456 360 Q530 396 552 470 Q486 448 442 404Z" fill="#c9d4d6" stroke="#6d7f83" stroke-width="4"/>
    <path d="M442 386 Q508 380 554 420 Q490 424 438 414Z" fill="#93a7ab" stroke="#6d7f83" stroke-width="4"/>
    <circle cx="448" cy="392" r="15" fill="#c9973f"/>
  </g>
  <path d="M118 380 L138 210 L196 126 L364 126 L422 210 L442 380 L372 404 L188 404Z" fill="url(#ironplate)"/>
  <path d="M118 380 L138 210 L196 126 L232 126 L186 226 L182 396Z" fill="#ff9a5c" opacity="0.16"/>
  <path d="M138 210 L196 126 L364 126 L422 210 L398 196 L348 148 L212 148 L162 196Z" fill="#4a3540"/>
  <path d="M170 210 q110 34 220 0 M162 300 q118 36 236 0" stroke="#120a10" stroke-width="9" fill="none"/>
  ${[170, 225, 335, 390].map(x => `<circle cx="${x}" cy="176" r="8" fill="#c9973f"/><circle cx="${x}" cy="340" r="8" fill="#c9973f"/>`).join('')}
  ${gear(196, 262, 30, '#8a6420')}${gear(366, 262, 30, '#8a6420')}
  <circle cx="280" cy="268" r="${p2 ? 74 : 60}" fill="url(#furnace)"/>
  <circle cx="280" cy="268" r="${p2 ? 108 : 88}" fill="#ff7a2a" opacity="${p2 ? 0.32 : 0.2}"/>
  <path d="M238 204 L238 332 M280 196 L280 340 M322 204 L322 332" stroke="#2a1408" stroke-width="15"/>
  <path d="M214 244 Q280 262 346 244 M214 296 Q280 314 346 296" stroke="#2a1408" stroke-width="10" fill="none"/>
  ${p2 ? `<path d="M222 208 l34 40 -22 34 40 30 M340 200 l-30 44 26 30 -36 38" stroke="#ffd76a" stroke-width="5" fill="none"/>
  <g fill="#ffb03c">${[[196,150],[356,140],[280,120],[160,300],[404,296],[238,392],[330,396]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5"/>`).join('')}</g>` : ''}
  <path d="M192 146 L280 96 L368 146 L350 200 Q280 170 210 200Z" fill="#1c1119"/>
  <path d="M208 138 L262 156 M352 138 L298 156" stroke="#0d070c" stroke-width="17" stroke-linecap="round"/>
  ${eye(240, 164, 10, '#ff4a2a')}${eye(322, 164, 10, '#ff4a2a')}
  <path d="M214 196 l16 30 16 -24 16 30 16 -24 16 30 16 -24 16 30 16 -24" stroke="#e8e2d0" stroke-width="9" fill="none" stroke-linejoin="round"/>
  <g stroke="#33512c" stroke-width="19" fill="none" stroke-linecap="round">
    <path d="M222 118 Q150 40 66 44 Q140 74 158 128"/>
    <path d="M338 118 Q410 40 494 44 Q420 74 402 128"/>
    <path d="M252 104 Q226 30 168 8 Q222 44 224 96"/>
    <path d="M308 104 Q334 30 392 8 Q338 44 336 96"/>
  </g>
  <g fill="#2a4a26">
    <path d="M120 66 l-34 -8 22 28Z"/><path d="M440 66 l34 -8 -22 28Z"/>
    <path d="M206 44 l-28 -20 8 34Z"/><path d="M354 44 l28 -20 -8 34Z"/>
  </g>
  <path d="M196 128 Q280 66 364 128 L352 100 Q280 52 208 100Z" fill="#c9973f"/>
  <circle cx="280" cy="82" r="17" fill="#ff6b4a"/><circle cx="280" cy="82" r="7" fill="#ffd76a"/>
  <path d="M150 180 q-44 90 -30 180 M410 180 q44 90 30 180" stroke="#2a4a26" stroke-width="10" fill="none"/>
</svg>`;
}
