// 작은 웹오디오 합성 효과음 — 외부 오디오 파일 없이 오프라인에서도 동작한다.
type Sfx =
  | 'tap'
  | 'pop'
  | 'success'
  | 'sparkle'
  | 'care'
  | 'page'
  | 'paint'
  | 'sparkleBig'
  | 'bubble'
  | 'toggle';

let enabled = true;
let ctx: AudioContext | null = null;

export function setSoundEnabled(value: boolean): void {
  enabled = value;
}

export function unlockAudio(): void {
  if (!enabled) return;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

function tone(freq: number, start: number, duration: number, type: OscillatorType, gain = 0.08, slideTo?: number): void {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(g).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSfx(kind: Sfx): void {
  if (!enabled) return;
  unlockAudio();
  if (!ctx) return;
  try {
    const t = ctx.currentTime + 0.005;
    switch (kind) {
      case 'tap':
        tone(620, t, 0.08, 'sine', 0.07);
        break;
      case 'toggle':
        tone(480, t, 0.06, 'sine', 0.05);
        tone(720, t + 0.05, 0.08, 'sine', 0.05);
        break;
      case 'pop':
        tone(520, t, 0.11, 'triangle', 0.09, 980);
        break;
      case 'bubble':
        tone(860, t, 0.1, 'sine', 0.08, 1400);
        break;
      case 'paint':
        tone(300, t, 0.05, 'sine', 0.035, 420);
        break;
      case 'page':
        tone(440, t, 0.12, 'sine', 0.05, 660);
        break;
      case 'care':
        tone(523, t, 0.14, 'sine', 0.07);
        tone(659, t + 0.11, 0.14, 'sine', 0.07);
        tone(784, t + 0.22, 0.22, 'sine', 0.07);
        break;
      case 'success':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.11, 0.28, 'triangle', 0.08));
        break;
      case 'sparkle':
        [1318, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.06, 0.2, 'sine', 0.045));
        break;
      case 'sparkleBig':
        [784, 988, 1175, 1568, 1976, 2349].forEach((f, i) => tone(f, t + i * 0.09, 0.35, 'triangle', 0.065));
        break;
    }
  } catch {
    // 오디오는 실패해도 앱 흐름을 막지 않는다.
  }
}
