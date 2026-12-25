import fs from 'node:fs';
import path from 'node:path';

const soundsDir = path.join(process.cwd(), 'assets', 'sounds');
fs.mkdirSync(soundsDir, { recursive: true });

const SAMPLE_RATE = 44100;

/**
 * Renders warm, acoustic-inspired marimba / glass-bell / bubble-pop UI sounds
 * at 44.1kHz 16-bit PCM with smooth cosine release (zero clicks or pops).
 */
function renderWav(filePath, durationSec, sampleFn) {
  const numSamples = Math.floor(durationSec * SAMPLE_RATE);
  const raw = new Float32Array(numSamples);

  let peak = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE;
    const v = sampleFn(t, durationSec);
    raw[i] = v;
    const abs = Math.abs(v);
    if (abs > peak) peak = abs;
  }

  // Gentle soft-clip & normalize to -2.5 dB headroom so Android speakers never distort
  const targetPeak = 0.72;
  const scale = peak > 0.001 ? Math.min(targetPeak / peak, 1.4) : 1;

  const buffer = Buffer.alloc(44 + numSamples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  // Smooth final 12ms fadeout to guarantee zero end-click
  const fadeSamples = Math.min(numSamples, Math.floor(0.012 * SAMPLE_RATE));

  for (let i = 0; i < numSamples; i++) {
    let s = Math.tanh(raw[i] * scale);
    if (i > numSamples - fadeSamples) {
      const p = (numSamples - i) / fadeSamples;
      s *= 0.5 - 0.5 * Math.cos(Math.PI * p);
    }
    buffer.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
}

/**
 * Acoustic marimba / Rhodes-bell note:
 * Harmonics decay faster than the fundamental -> warm, glassy, Duolingo-like tone!
 */
function marimbaNote(t, start, dur, freq, gain = 0.5, decay = 7.5, shimmer = true) {
  if (t < start || t > start + dur) return 0;
  const lt = t - start;

  // Smooth 6ms raised-cosine attack (no click)
  const attackTime = 0.006;
  const attack = lt < attackTime ? 0.5 - 0.5 * Math.cos((Math.PI * lt) / attackTime) : 1;

  // Smooth release over last 25ms
  const rem = dur - lt;
  const release = rem < 0.025 ? 0.5 - 0.5 * Math.cos((Math.PI * rem) / 0.025) : 1;

  const env1 = Math.exp(-lt * decay);
  const env2 = Math.exp(-lt * (decay * 2.1));
  const env3 = Math.exp(-lt * (decay * 3.8));

  const w1 = Math.sin(2 * Math.PI * freq * lt);
  // Subtle detuned chorus twin for lush warmth
  const w1b = shimmer ? 0.18 * Math.sin(2 * Math.PI * (freq * 1.0025) * lt) : 0;
  // Warm 2nd & 3rd overtones that fade quickly like a real struck bar
  const w2 = 0.22 * Math.sin(2 * Math.PI * freq * 2 * lt) * env2;
  const w3 = 0.07 * Math.sin(2 * Math.PI * freq * 3 * lt) * env3;

  return ((w1 + w1b) * env1 + w2 + w3) * attack * release * gain;
}

// 1. TAP: Crisp, soft wooden bubble-pop (55ms)
renderWav(path.join(soundsDir, 'tap.wav'), 0.06, (t) => {
  const env = (t < 0.004 ? t / 0.004 : 1) * Math.exp(-t * 68);
  // Gentle upward pitch sweep 420Hz -> 690Hz
  const phase = 2 * Math.PI * (420 * t + 0.5 * 5200 * t * t);
  return Math.sin(phase) * env * 0.45;
});

// 2. CORRECT: Cheerful Duolingo-inspired warm rising G-major chime (460ms)
renderWav(path.join(soundsDir, 'correct.wav'), 0.48, (t) => {
  let out = 0;
  // Soft warm root undertone (G4)
  out += marimbaNote(t, 0.0, 0.34, 392.0, 0.22, 6.5, false);
  // Crisp rising two-step chime: G5 -> B5 -> D6
  out += marimbaNote(t, 0.0, 0.28, 783.99, 0.48, 8.5, true);
  out += marimbaNote(t, 0.075, 0.34, 987.77, 0.46, 7.2, true);
  out += marimbaNote(t, 0.145, 0.33, 1174.66, 0.44, 6.2, true);
  return out;
});

// 3. WRONG: Polite, soft muted low marimba double-drop (380ms) — never harsh!
renderWav(path.join(soundsDir, 'wrong.wav'), 0.4, (t) => {
  let out = 0;
  // Soft F4 -> muted D4 with slight gentle downward droop
  if (t < 0.17) {
    const f1 = 349.23 - t * 35;
    out += marimbaNote(t, 0.0, 0.16, f1, 0.46, 11.0, false);
  }
  if (t >= 0.12) {
    const lt = t - 0.12;
    const f2 = 277.18 - lt * 40;
    out += marimbaNote(t, 0.12, 0.27, f2, 0.5, 8.5, false);
  }
  return out;
});

// 4. LEVELUP / EXAM PASS: Sparkling celebratory C-major-9 marimba/celesta fanfare (920ms)
renderWav(path.join(soundsDir, 'levelup.wav'), 0.95, (t) => {
  let out = 0;
  // Arpeggio C5 -> E5 -> G5 -> C6
  out += marimbaNote(t, 0.0, 0.4, 523.25, 0.42, 6.5, true);
  out += marimbaNote(t, 0.09, 0.42, 659.25, 0.42, 6.2, true);
  out += marimbaNote(t, 0.18, 0.45, 783.99, 0.44, 5.8, true);
  // Warm lush final chord (C5 + G5 + C6 + E6)
  out += marimbaNote(t, 0.29, 0.64, 523.25, 0.26, 4.2, false);
  out += marimbaNote(t, 0.29, 0.64, 783.99, 0.28, 4.4, true);
  out += marimbaNote(t, 0.29, 0.65, 1046.5, 0.46, 4.0, true);
  out += marimbaNote(t, 0.35, 0.58, 1318.51, 0.28, 4.8, true);
  return out;
});

console.log('Synthesized 44.1kHz warm marimba UI sound effects successfully!');
