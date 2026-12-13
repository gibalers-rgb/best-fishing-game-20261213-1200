// Tiny synthesized WebAudio sounds — no audio files, fully offline.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.10, freq = 900, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  cast()   { noise(0.35, 0.06, 1600); tone(700, 0.3, 'sine', 0.04, 220); },
  splash() { noise(0.30, 0.14, 700); tone(320, 0.18, 'sine', 0.07, 140); },
  plip()   { tone(880, 0.12, 'sine', 0.12, 1320); tone(1320, 0.16, 'sine', 0.10, 1760, 0.09); },
  hook()   { tone(520, 0.10, 'triangle', 0.14, 780); noise(0.15, 0.10, 1100); },
  perfect(){ [784, 988, 1175].forEach((f, i) => tone(f, 0.16, 'triangle', 0.13, null, i * 0.07)); },
  reel()   { tone(1500 + Math.random() * 300, 0.03, 'square', 0.025); },
  surge()  { noise(0.4, 0.12, 500); tone(180, 0.35, 'sawtooth', 0.05, 90); },
  snap()   { tone(1400, 0.08, 'square', 0.12, 300); noise(0.2, 0.10, 2400); },
  escape() { tone(600, 0.3, 'sine', 0.10, 240); },
  coin()   { tone(1568, 0.09, 'square', 0.06); tone(2093, 0.18, 'square', 0.06, null, 0.08); },
  buy()    { sfx.coin(); tone(1047, 0.2, 'triangle', 0.10, null, 0.16); },
  jingle(rarity) {
    const base = rarity === 'Legendary' ? [659, 784, 988, 1319, 1568]
      : rarity === 'Epic' ? [587, 740, 880, 1175]
      : rarity === 'Rare' ? [523, 659, 784] : [523, 659];
    base.forEach((f, i) => tone(f, 0.28, 'triangle', 0.13, null, i * 0.11));
  },
};
