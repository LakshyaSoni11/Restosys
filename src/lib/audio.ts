'use client';

export type SoundName = 'pop' | 'bell' | 'coin' | 'sizzle' | 'whoosh';

const STORAGE_KEY = 'the-pass:sound';

let context: AudioContext | null = null;

function readPreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

let enabled = readPreference();

export function isSoundEnabled(): boolean {
  return enabled;
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off');
    } catch {
      return;
    }
  }
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const Ctor = window.AudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  type: OscillatorType,
  gain: number,
): void {
  const oscillator = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(gain, start + 0.018);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(volume);
  volume.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function noise(ctx: AudioContext, start: number, duration: number, gain: number): void {
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / length);
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const volume = ctx.createGain();
  filter.type = 'bandpass';
  filter.frequency.value = 2400;
  filter.Q.value = 0.7;
  volume.gain.setValueAtTime(gain, start);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.buffer = buffer;
  source.connect(filter);
  filter.connect(volume);
  volume.connect(ctx.destination);
  source.start(start);
}

export function playSound(name: SoundName): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  switch (name) {
    case 'pop':
      tone(ctx, 420, now, 0.12, 'sine', 0.12);
      tone(ctx, 640, now + 0.03, 0.1, 'triangle', 0.05);
      break;
    case 'bell':
      tone(ctx, 880, now, 0.5, 'sine', 0.11);
      tone(ctx, 1320, now, 0.62, 'sine', 0.05);
      tone(ctx, 1760, now + 0.04, 0.4, 'sine', 0.03);
      break;
    case 'coin':
      tone(ctx, 1046, now, 0.09, 'square', 0.05);
      tone(ctx, 1568, now + 0.08, 0.16, 'triangle', 0.06);
      break;
    case 'sizzle':
      noise(ctx, now, 0.22, 0.08);
      break;
    case 'whoosh':
      noise(ctx, now, 0.32, 0.04);
      tone(ctx, 180, now, 0.3, 'sine', 0.05);
      break;
    default:
      break;
  }
}
