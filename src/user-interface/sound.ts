/**
 * Small JRPG-style sound effects, synthesized with the Web Audio API, so there
 * are no audio files or licenses to track. Audio starts after the first click
 * or key press, as browsers require; until then (and where Web Audio is
 * missing, as in tests) every sound quietly does nothing.
 */

const MASTER_VOLUME = 0.35;

let context: AudioContext | undefined;
let master: GainNode | undefined;
const readyListeners: ((ctx: AudioContext) => void)[] = [];

/**
 * Calls back once the audio context exists, inside the first user gesture, so
 * the background music can start there too. Calls straight away if it already exists.
 */
export function onAudioReady(listener: (ctx: AudioContext) => void): void {
  if (context) { listener(context); } else { readyListeners.push(listener); }
}

function audio(): {ctx: AudioContext; out: GainNode} | undefined {
  if (!context || !master || context.state !== 'running') { return undefined; }
  return {ctx: context, out: master};
}

/** Creates the audio context on the first user gesture. Safe to call more than once. */
export function enableSoundOnFirstGesture(): void {
  if (typeof window === 'undefined' || !('AudioContext' in window)) { return; }
  const start = () => {
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = MASTER_VOLUME;
      master.connect(context.destination);
      const ctx = context;
      readyListeners.splice(0).forEach((listener) => listener(ctx));
    }
    void context.resume();
  };
  window.addEventListener('pointerdown', start, {capture: true, once: true});
  window.addEventListener('keydown', start, {capture: true, once: true});
}

function noiseBuffer(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) { data[i] = Math.random() * 2 - 1; }
  return buffer;
}

/** A tone with a quick attack and an exponential fade. */
function tone(
  ctx: BaseAudioContext, out: AudioNode, type: OscillatorType, frequency: number, start: number, length: number, volume: number,
  endFrequency?: number,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (endFrequency) { osc.frequency.exponentialRampToValueAtTime(endFrequency, start + length); }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(out);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

/** Filtered noise, for swishes and impacts. */
function noise(
  ctx: BaseAudioContext, out: AudioNode, filter: BiquadFilterType, from: number, to: number, start: number, length: number, volume: number,
): void {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, length);
  const biquad = ctx.createBiquadFilter();
  biquad.type = filter;
  biquad.Q.value = 1.2;
  biquad.frequency.setValueAtTime(from, start);
  biquad.frequency.exponentialRampToValueAtTime(to, start + length);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(biquad).connect(gain).connect(out);
  source.start(start);
}

const note = (semitonesFromA4: number) => 440 * 2 ** (semitonesFromA4 / 12);

type Recipe = (ctx: BaseAudioContext, out: AudioNode, t: number) => void;

/** How each sound is made, starting at time t. Exported so a page can render them offline. */
export const SOUND_RECIPES: {[name: string]: Recipe} = {
  /** A card being played: a quick paper swish. */
  playCard: (ctx, out, t) => {
    noise(ctx, out, 'bandpass', 900, 3200, t, 0.14, 1.6);
  },
  /** A direct hit: a punchy thump with a crack. */
  hit: (ctx, out, t) => {
    tone(ctx, out, 'sine', 160, t, 0.16, 0.9, 55);
    noise(ctx, out, 'lowpass', 3000, 400, t, 0.12, 0.6);
  },
  /** Block, gained or soaking up a hit: a short bright clank. */
  block: (ctx, out, t) => {
    [520, 1170, 1890].forEach((frequency, i) => tone(ctx, out, 'triangle', frequency, t, 0.22 - i * 0.04, 0.28 - i * 0.07));
    noise(ctx, out, 'highpass', 4000, 6000, t, 0.05, 0.25);
  },
  /** A button press: a soft wooden tock. */
  click: (ctx, out, t) => {
    tone(ctx, out, 'sine', 1100, t, 0.05, 0.35, 650);
    noise(ctx, out, 'highpass', 3000, 5000, t, 0.015, 0.15);
  },
  /** Choosing a card reward: a bright two-note chime. */
  pick: (ctx, out, t) => {
    tone(ctx, out, 'triangle', note(19), t, 0.22, 0.4);
    tone(ctx, out, 'triangle', note(26), t + 0.07, 0.3, 0.36);
  },
  /** Drawing a card: a light, short flick, quieter than playing one. */
  draw: (ctx, out, t) => {
    noise(ctx, out, 'bandpass', 2200, 4500, t, 0.07, 0.9);
  },
  /** Victory: a short rising fanfare. */
  victory: (ctx, out, t) => {
    // C5 E5 G5, then a held C major chord
    [3, 7, 10].forEach((n, i) => tone(ctx, out, 'square', note(n), t + i * 0.11, 0.14, 0.12));
    [15, 10, 7, 3].forEach((n) => tone(ctx, out, 'triangle', note(n), t + 0.36, 0.9, 0.16));
    tone(ctx, out, 'square', note(15), t + 0.36, 0.5, 0.08);
  },
  /** Defeat: a slow falling minor phrase. */
  defeat: (ctx, out, t) => {
    // G4 Eb4 C4, then a low C minor chord
    [-2, -6, -9].forEach((n, i) => tone(ctx, out, 'triangle', note(n), t + i * 0.28, 0.32, 0.4));
    [-21, -18, -14].forEach((n) => tone(ctx, out, 'triangle', note(n), t + 0.84, 1.1, 0.28));
  },
};

function play(name: string, delay = 0): void {
  const a = audio();
  if (!a) { return; }
  SOUND_RECIPES[name](a.ctx, a.out, a.ctx.currentTime + delay);
}

export const playCardSound = (): void => play('playCard');
/** Timed to land as the attacker's lunge reaches its target. */
export const hitSound = (delay = 0.12): void => play('hit', delay);
export const blockSound = (delay = 0): void => play('block', delay);
export const clickSound = (): void => play('click');
export const pickSound = (): void => play('pick');
export const drawSound = (): void => play('draw');
export const victorySound = (): void => play('victory');
export const defeatSound = (): void => play('defeat');
