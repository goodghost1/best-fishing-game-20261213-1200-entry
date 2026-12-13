// Tiny synthesized sound: cast whoosh, splash, bite bell, reel clicks and a
// landing thump. No audio files, everything is oscillators and noise.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
function noise(dur, gain = 0.1, lowpass = 900) {
  const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lowpass;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const sfx = {
  cast: () => noise(0.35, 0.06, 2400),
  splash: () => noise(0.4, 0.14, 700),
  bite: () => { tone(1318, 0.16, 'triangle', 0.16); setTimeout(() => tone(1760, 0.2, 'triangle', 0.16), 110); },
  hook: () => tone(520, 0.12, 'square', 0.07, 880),
  click: () => tone(1900, 0.03, 'square', 0.025),
  snap: () => { noise(0.12, 0.16, 3200); tone(240, 0.3, 'sawtooth', 0.06, 90); },
  land: () => { noise(0.3, 0.12, 500); tone(392, 0.25, 'triangle', 0.12); setTimeout(() => tone(587, 0.35, 'triangle', 0.12), 130); },
  coin: () => tone(1568, 0.14, 'triangle', 0.1, 2093),
};
