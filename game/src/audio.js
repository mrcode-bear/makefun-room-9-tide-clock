// Room 9 sound: every noise is synthesised with WebAudio — clicks with
// weight, a keypad beep, a safe clunk, rain under it all. No audio files,
// so the game loads nothing and works offline. Sound starts on the first
// click, as browsers require, and a mute toggle lives in the HUD.

let ctx = null;
let master = null;
let muted = false;
let rainNodes = null;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.9;
  return muted;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  startRain();
  return ctx;
}

// Filtered noise, low and steady: rain on a lighthouse window.
function startRain() {
  const seconds = 2;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28; // brown-ish, softer than white noise
    data[i] = last * 0.6;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const gain = ctx.createGain();
  gain.gain.value = 0.042; // present, never louder than the clicks
  source.connect(filter).connect(gain).connect(master);
  source.start();
  rainNodes = { source, gain };
}

function tone({ freq, end, type = "sine", dur = 0.12, gain = 0.16, delay = 0 }) {
  if (!ensureContext()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.08, gain = 0.12, freq = 1800, delay = 0 }) {
  if (!ensureContext()) return;
  const t0 = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const env = ctx.createGain();
  env.gain.value = gain;
  source.connect(filter).connect(env).connect(master);
  source.start(t0);
}

// The game's small vocabulary of sounds, one function per event.
export const sfx = {
  poke() { tone({ freq: 320, end: 210, type: "triangle", dur: 0.07, gain: 0.07 }); },
  pickup() {
    tone({ freq: 660, type: "triangle", dur: 0.1, gain: 0.12 });
    tone({ freq: 990, type: "triangle", dur: 0.14, gain: 0.1, delay: 0.07 });
  },
  keyTurn() {
    noiseBurst({ dur: 0.05, gain: 0.1, freq: 2600 });
    tone({ freq: 180, end: 90, type: "square", dur: 0.14, gain: 0.05, delay: 0.06 });
    noiseBurst({ dur: 0.09, gain: 0.14, freq: 900, delay: 0.16 });
  },
  drawer() { noiseBurst({ dur: 0.35, gain: 0.08, freq: 420 }); },
  screw() {
    for (let i = 0; i < 4; i++) noiseBurst({ dur: 0.04, gain: 0.07, freq: 3200, delay: i * 0.11 });
    tone({ freq: 140, end: 70, type: "triangle", dur: 0.2, gain: 0.1, delay: 0.48 });
  },
  fuseIn() {
    tone({ freq: 120, type: "sawtooth", dur: 0.08, gain: 0.05 });
    tone({ freq: 880, type: "sine", dur: 0.25, gain: 0.08, delay: 0.09 });
    tone({ freq: 1320, type: "sine", dur: 0.3, gain: 0.05, delay: 0.16 });
  },
  beep(digit) { tone({ freq: 620 + digit * 40, type: "square", dur: 0.07, gain: 0.045 }); },
  denied() {
    tone({ freq: 196, type: "square", dur: 0.16, gain: 0.07 });
    tone({ freq: 185, type: "square", dur: 0.22, gain: 0.07, delay: 0.17 });
  },
  safeOpen() {
    tone({ freq: 1046, type: "triangle", dur: 0.16, gain: 0.1 });
    tone({ freq: 1318, type: "triangle", dur: 0.2, gain: 0.1, delay: 0.12 });
    noiseBurst({ dur: 0.4, gain: 0.13, freq: 300, delay: 0.3 });
    tone({ freq: 82, end: 55, type: "sine", dur: 0.45, gain: 0.18, delay: 0.3 });
  },
  dialTurn() {
    noiseBurst({ dur: 0.035, gain: 0.09, freq: 2400 });
    tone({ freq: 440, end: 330, type: "triangle", dur: 0.06, gain: 0.06, delay: 0.03 });
  },
  chainFall() {
    for (let i = 0; i < 7; i++) {
      noiseBurst({ dur: 0.06, gain: 0.1, freq: 1500 + i * 220, delay: i * 0.07 });
    }
    tone({ freq: 98, end: 60, type: "sine", dur: 0.4, gain: 0.16, delay: 0.5 });
  },
  doorOpen() {
    noiseBurst({ dur: 0.9, gain: 0.07, freq: 500 });
    tone({ freq: 523, type: "triangle", dur: 0.5, gain: 0.09, delay: 0.35 });
    tone({ freq: 659, type: "triangle", dur: 0.5, gain: 0.09, delay: 0.55 });
    tone({ freq: 784, type: "triangle", dur: 0.8, gain: 0.1, delay: 0.75 });
    if (rainNodes) rainNodes.gain.gain.linearRampToValueAtTime(0.015, ctx.currentTime + 2);
  },
  hint() { tone({ freq: 784, type: "sine", dur: 0.18, gain: 0.07 }); },
};
