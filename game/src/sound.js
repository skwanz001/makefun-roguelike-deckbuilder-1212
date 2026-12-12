// sound.js — every effect is synthesised with Web Audio; no audio files ship.
let ctx = null;
function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  playCard() { tone(520, 0.12, "triangle", 0.1, 880); },
  hit()      { tone(180, 0.16, "sawtooth", 0.14, 60); tone(90, 0.2, "square", 0.08, 45); },
  block()    { tone(340, 0.14, "triangle", 0.12, 240); },
  poison()   { tone(700, 0.25, "sine", 0.08, 300); },
  hurt()     { tone(240, 0.22, "sawtooth", 0.13, 110); },
  draw()     { tone(880, 0.07, "sine", 0.05, 1180); },
  coin()     { tone(1320, 0.09, "square", 0.05); tone(1760, 0.14, "square", 0.05, null, 0.07); },
  power()    { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.22, "triangle", 0.1, null, i * 0.08)); },
  victory()  { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, "triangle", 0.12, null, i * 0.13)); },
  defeat()   { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "triangle", 0.12, null, i * 0.16)); },
  click()    { tone(660, 0.06, "triangle", 0.07); },
};
