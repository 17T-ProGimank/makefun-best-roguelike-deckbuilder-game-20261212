// sound.js — WebAudio synth blips, no audio assets. Every sound is a short
// oscillator envelope; the context is created lazily on first user gesture.
let ctx = null;
let muted = false;

function ensureContext() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sound = {
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  click() { tone(660, 0.06, 'triangle', 0.05); },
  playCard() { tone(420, 0.12, 'triangle', 0.07, 760); },
  attack() { tone(220, 0.14, 'sawtooth', 0.06, 90); },
  block() { tone(300, 0.1, 'square', 0.04, 240); },
  hurt() { tone(160, 0.18, 'sawtooth', 0.08, 70); },
  poison() { tone(520, 0.2, 'sine', 0.05, 180); },
  heal() { tone(523, 0.16, 'sine', 0.06); tone(784, 0.2, 'sine', 0.06, null, 0.09); },
  coin() { tone(988, 0.08, 'square', 0.04); tone(1319, 0.14, 'square', 0.04, null, 0.07); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, null, i * 0.11)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.07, null, i * 0.16)); },
  turn() { tone(440, 0.08, 'triangle', 0.05); tone(587, 0.1, 'triangle', 0.05, null, 0.07); },
};
