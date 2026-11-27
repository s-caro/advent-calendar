// Tiny synthesized sounds (Web Audio). Off by default; iOS only allows audio
// after a user tap, so the AudioContext is created on the first sound after a tap.

import { unlockIOSAudio, wake } from './ios-audio.js';

const KEY = 'advent-sound';
let ctx = null;

export const sound = {
  get on() { return localStorage.getItem(KEY) === '1'; },
  set on(v) { localStorage.setItem(KEY, v ? '1' : '0'); if (v) { unlockIOSAudio(); unlock(); } },
  tone(freq = 660, dur = 0.12, type = 'sine', vol = 0.15, delay = 0) {
    if (!this.on) return;
    unlock();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  },
  good() { this.tone(880, 0.1, 'triangle'); this.tone(1320, 0.15, 'triangle', 0.12, 0.08); },
  bad() { this.tone(180, 0.2, 'square', 0.06); },
  tap() { this.tone(520, 0.05, 'triangle', 0.08); },
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.14, i * 0.12)); },
  note(i) { this.tone([392, 494, 587, 698][i % 4], 0.3, 'sine', 0.18); },
};

function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    unlockIOSAudio();
    ctx = new AC();
  }
  wake(ctx);
}
