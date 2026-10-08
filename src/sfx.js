let ctx;
const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
function tone(f, d = 0.08, type = "sine", v = 0.08, at = 0) {
  try {
    const x = ac();
    if (x.state === "suspended") x.resume();
    const o = x.createOscillator(), g = x.createGain(), t = x.currentTime + at;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(x.destination); o.start(t); o.stop(t + d + 0.02);
  } catch {}
}
export const sfx = {
  tick: () => tone(1400, 0.04),
  bad: () => tone(140, 0.25, "sawtooth", 0.1),
  win: () => [523, 659, 784].forEach((f, i) => tone(f, 0.18, "triangle", 0.1, i * 0.1)),
  drop: () => { tone(55, 0.9, "sawtooth", 0.14); tone(82, 0.9, "sawtooth", 0.1); },
};
sfx.note = (f) => tone(f, 0.3, "triangle", 0.1);
