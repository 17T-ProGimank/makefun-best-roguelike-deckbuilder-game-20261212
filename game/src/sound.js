// sound.js — tiny WebAudio synth: no assets, just oscillators shaped
// into card snaps, brass hits, coin chimes and a low furnace hum.
let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export function playSound(kind) {
  try {
    switch (kind) {
      case 'card': tone(620, 0.09, 'triangle', 0.1, 940); break;
      case 'hit': tone(180, 0.16, 'square', 0.1, 70); tone(1200, 0.06, 'triangle', 0.06, 700); break;
      case 'block': tone(340, 0.14, 'triangle', 0.11, 240); break;
      case 'hurt': tone(140, 0.22, 'sawtooth', 0.09, 60); break;
      case 'coin': tone(1320, 0.09, 'sine', 0.09); tone(1760, 0.14, 'sine', 0.09, null, 0.07); break;
      case 'bloom': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'sine', 0.09, null, i * 0.07)); break;
      case 'potion': tone(420, 0.2, 'sine', 0.1, 840); break;
      case 'turn': tone(392, 0.14, 'triangle', 0.09); tone(587, 0.16, 'triangle', 0.09, null, 0.09); break;
      case 'win': [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, null, i * 0.12)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.11, null, i * 0.16)); break;
      case 'boss': tone(65, 0.9, 'sawtooth', 0.13, 49); tone(98, 0.9, 'square', 0.06, 73, 0.1); break;
      default: tone(520, 0.08, 'sine', 0.07);
    }
  } catch (e) { /* sound is decoration; never break the game for it */ }
}
