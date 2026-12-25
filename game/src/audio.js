// audio.js — tiny WebAudio synth: footsteps, chimes, sword, fanfare, and a
// soft wandering melody. No audio files, so the game stays fully offline.

let ctx = null;
let musicTimer = null;

export function initAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    startMusic();
  } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slideTo = null) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  step() { tone(140 + Math.random() * 40, 0.07, 'triangle', 0.015); },
  hoof() { tone(95, 0.08, 'triangle', 0.03); tone(80, 0.08, 'triangle', 0.025, 0.09); },
  swing() { tone(720, 0.14, 'sawtooth', 0.02, 0, 180); },
  hit() { tone(220, 0.12, 'square', 0.05, 0, 90); },
  hurt() { tone(160, 0.2, 'square', 0.06, 0, 70); },
  shard() { [880, 1174, 1568].forEach((f, i) => tone(f, 0.35, 'sine', 0.07, i * 0.09)); },
  coin() { tone(1320, 0.1, 'square', 0.03); tone(1760, 0.22, 'square', 0.03, 0.07); },
  talk() { tone(520, 0.09, 'sine', 0.04); tone(660, 0.12, 'sine', 0.04, 0.08); },
  quest() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.07, i * 0.12)); },
  fanfare() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.55, 'triangle', 0.09, i * 0.16));
  },
  splash() { tone(300, 0.18, 'sine', 0.03, 0, 120); },
};

// A slow pentatonic wander, quiet enough to explore to.
function startMusic() {
  const scale = [262, 294, 330, 392, 440, 523, 587];
  let step = 0;
  const play = () => {
    if (!ctx) return;
    const base = scale[Math.floor(Math.random() * scale.length)];
    tone(base, 1.6, 'sine', 0.022);
    if (step % 2 === 0) tone(base / 2, 2.4, 'triangle', 0.018);
    if (Math.random() < 0.4) tone(scale[Math.floor(Math.random() * scale.length)] * 2, 1.1, 'sine', 0.012, 0.5);
    step++;
    musicTimer = setTimeout(play, 1900 + Math.random() * 900);
  };
  play();
}

export function stopMusic() {
  if (musicTimer) clearTimeout(musicTimer);
  musicTimer = null;
}
