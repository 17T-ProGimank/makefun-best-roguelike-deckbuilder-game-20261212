// scene.js — the clockwork glasshouse itself: arched panes, moonlight,
// god-rays, hanging vines, distant domes and a reflective tiled floor.
// One big inline SVG, recoloured per room (boss = furnace-red gloom).
export function sceneSVG(variant = 'battle') {
  const boss = variant === 'boss';
  const sky1 = boss ? '#1a0b12' : '#07231f';
  const sky2 = boss ? '#3d1220' : '#0e4a3e';
  const glow = boss ? '#ff5a2a' : '#ffe9b0';
  let panes = '';
  for (let i = 0; i <= 10; i++) {
    const x = i * 128;
    panes += `<path d="M${x} 800 L${x} 240 Q${x} 60 640 -60" stroke="rgba(190,230,205,0.10)" stroke-width="3" fill="none"/>`;
  }
  for (let r = 0; r < 5; r++) {
    const y = 120 + r * 105;
    panes += `<path d="M0 ${y + 60} Q640 ${y - 90} 1280 ${y + 60}" stroke="rgba(190,230,205,0.08)" stroke-width="3" fill="none"/>`;
  }
  let vines = '';
  const vineX = [60, 170, 300, 980, 1110, 1225, 470, 820];
  vineX.forEach((x, i) => {
    const len = 150 + (i * 53) % 190;
    vines += `<path d="M${x} -10 q${i % 2 ? 26 : -26} ${len * 0.5} 0 ${len}" stroke="#0a2e22" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    for (let j = 0; j < 5; j++) {
      const ly = 30 + j * (len / 5);
      vines += `<ellipse cx="${x + (j % 2 ? 17 : -17)}" cy="${ly}" rx="19" ry="9" fill="#103d2a" transform="rotate(${j % 2 ? 32 : -32} ${x} ${ly})"/>`;
    }
  });
  let spores = '';
  for (let i = 0; i < 42; i++) {
    const x = (i * 173) % 1280, y = 90 + (i * 97) % 480, r = 1.6 + (i % 3);
    spores += `<circle class="spore" cx="${x}" cy="${y}" r="${r}" fill="${glow}" opacity="${0.25 + (i % 4) * 0.14}" style="animation-delay:${(i % 9) * 0.7}s"/>`;
  }
  let floorLines = '';
  for (let i = -6; i <= 6; i++) {
    floorLines += `<path d="M${640 + i * 46} 585 L${640 + i * 190} 800" stroke="rgba(255,233,176,0.10)" stroke-width="2"/>`;
  }
  for (let r = 0; r < 4; r++) {
    const y = 612 + r * 52;
    floorLines += `<path d="M0 ${y} Q640 ${y - 26} 1280 ${y}" stroke="rgba(255,233,176,0.09)" stroke-width="2" fill="none"/>`;
  }
  const crack = boss ? `
    <g stroke="rgba(255,190,160,0.5)" stroke-width="2.5" fill="none">
      <path d="M880 90 l-60 70 45 30 -70 80"/><path d="M880 90 l70 55 -40 45 65 60"/>
      <path d="M820 160 l-95 25"/><path d="M950 145 l90 10"/><path d="M795 240 l-80 70"/>
    </g>` : '';
  return `<svg class="scene" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky1}"/><stop offset="0.55" stop-color="${sky2}"/>
      <stop offset="1" stop-color="#04150f"/>
    </linearGradient>
    <radialGradient id="moonglow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${glow}" stop-opacity="0.85"/>
      <stop offset="0.35" stop-color="${glow}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d3a2e"/><stop offset="1" stop-color="#03120d"/>
    </linearGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${glow}" stop-opacity="0.20"/>
      <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#sky)"/>
  <circle cx="${boss ? 880 : 1010}" cy="128" r="190" fill="url(#moonglow)"/>
  <circle cx="${boss ? 880 : 1010}" cy="128" r="${boss ? 54 : 44}" fill="${boss ? '#ffb08a' : '#fff3cf'}"/>
  <circle cx="${boss ? 862 : 995}" cy="116" r="9" fill="rgba(120,90,40,0.25)"/>
  <circle cx="${boss ? 898 : 1026}" cy="142" r="6" fill="rgba(120,90,40,0.25)"/>
  <g fill="#06231b" opacity="0.85">
    <path d="M-40 585 L-40 430 Q90 300 220 430 L220 585 Z"/>
    <path d="M1050 585 L1050 400 Q1170 280 1300 400 L1300 585 Z"/>
    <path d="M330 585 L330 470 Q430 380 530 470 L530 585 Z" opacity="0.6"/>
    <rect x="86" y="300" width="10" height="60"/><circle cx="91" cy="292" r="14"/>
    <rect x="1168" y="272" width="10" height="60"/><circle cx="1173" cy="264" r="14"/>
  </g>
  ${panes}
  <g fill="#0a3527" stroke="#c9973f" stroke-opacity="0.35" stroke-width="5">
    <path d="M70 800 L70 300 Q70 90 330 30" fill="none"/>
    <path d="M1210 800 L1210 300 Q1210 90 950 30" fill="none"/>
    <path d="M330 30 Q640 -30 950 30" fill="none"/>
  </g>
  ${crack}
  <polygon points="880,60 1030,60 760,620 520,620" fill="url(#ray)"/>
  <polygon points="300,40 390,40 240,620 90,620" fill="url(#ray)" opacity="0.7"/>
  ${vines}
  <rect y="585" width="1280" height="215" fill="url(#floor)"/>
  <ellipse cx="640" cy="600" rx="620" ry="42" fill="${glow}" opacity="0.07"/>
  ${floorLines}
  <g fill="#041c13">
    <path d="M0 800 L0 690 Q40 640 26 580 Q70 650 84 700 Q110 630 128 800 Z"/>
    <path d="M1280 800 L1280 680 Q1242 632 1256 566 Q1212 644 1198 696 Q1172 622 1152 800 Z"/>
  </g>
  <g fill="#0d4030">
    <ellipse cx="52" cy="716" rx="34" ry="13" transform="rotate(-24 52 716)"/>
    <ellipse cx="1228" cy="706" rx="36" ry="13" transform="rotate(24 1228 706)"/>
    <ellipse cx="110" cy="752" rx="30" ry="11" transform="rotate(-12 110 752)"/>
    <ellipse cx="1176" cy="748" rx="30" ry="11" transform="rotate(12 1176 748)"/>
  </g>
  ${spores}
</svg>`;
}
