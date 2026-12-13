// Synthesized WebAudio only: no audio files, no network. Every sound is a few
// oscillators / filtered noise shaped by an envelope. Created lazily on the
// first user gesture so browsers never block it.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.06); },
  draw() { noise(0.09, 0.05, 2400); },
  playCard() { noise(0.12, 0.08, 1600); tone(440, 0.1, 'triangle', 0.05, 620); },
  attack() { noise(0.16, 0.14, 700); tone(160, 0.18, 'sawtooth', 0.07, 70); },
  heavyAttack() { noise(0.3, 0.2, 420); tone(110, 0.34, 'sawtooth', 0.1, 45); },
  block() { tone(220, 0.14, 'square', 0.05, 180); noise(0.08, 0.05, 3000); },
  hurt() { tone(240, 0.2, 'sawtooth', 0.09, 110); },
  poison() { tone(520, 0.22, 'sine', 0.07, 260); noise(0.18, 0.04, 1200); },
  burn() { noise(0.28, 0.1, 500); tone(90, 0.26, 'triangle', 0.08, 60); },
  heal() { tone(523, 0.18, 'sine', 0.07); tone(784, 0.24, 'sine', 0.07, null, 0.1); },
  gold() { tone(1180, 0.09, 'triangle', 0.07); tone(1560, 0.14, 'triangle', 0.06, null, 0.07); },
  relic() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, null, i * 0.09));
  },
  potion() { tone(380, 0.16, 'sine', 0.08, 720); noise(0.12, 0.04, 2000, 0.05); },
  enemyDie() { tone(320, 0.4, 'sawtooth', 0.08, 55); noise(0.35, 0.1, 600); },
  endTurn() { tone(392, 0.12, 'triangle', 0.06, 330); },
  victory() {
    [392, 523, 659, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, null, i * 0.12));
  },
  defeat() {
    [330, 262, 196, 131].forEach((f, i) => tone(f, 0.42, 'sine', 0.09, null, i * 0.18));
  },
  mapStep() { noise(0.1, 0.06, 900); tone(300, 0.1, 'triangle', 0.05, 380); },
  denied() { tone(180, 0.14, 'square', 0.05, 150); },
  charge() { tone(140, 0.5, 'sawtooth', 0.07, 320); noise(0.4, 0.05, 500, 0.05); },
  upgrade() {
    tone(880, 0.16, 'triangle', 0.08); tone(1174, 0.22, 'triangle', 0.08, null, 0.09);
    noise(0.14, 0.05, 3400, 0.04);
  },
  event() { tone(494, 0.3, 'sine', 0.06); tone(370, 0.36, 'sine', 0.06, null, 0.16); },
  bigHit() { noise(0.4, 0.24, 300); tone(80, 0.45, 'sawtooth', 0.12, 38); },
};
