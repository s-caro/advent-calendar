// Background music: traditional PUBLIC-DOMAIN carols (Jingle Bells, We Wish You
// a Merry Christmas, Deck the Halls), arranged here and synthesized live with
// Web Audio (music-box bells + soft bass). No audio files, nothing copyrighted.
// Off by default. iOS only allows audio after a tap, so it starts on a tap.

import { unlockIOSAudio, stopSilent, wake } from './ios-audio.js';

const KEY = 'advent-music';
let ctx = null;
let master = null;
let timer = null;
let songIndex = 0;
let queue = [];
let nextTime = 0;

// Notes: "NAME:beats", "-" = rest. Bass: one note per bar.
const SONGS = [
  { // Jingle Bells (J. Pierpont, 1857) - chorus
    bpm: 132, beatsPerBar: 4,
    melody: 'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 '
      + 'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4',
    bass: 'C3 C3 C3 C3 F3 C3 D3 G2 C3 C3 C3 C3 F3 C3 G2 C3',
  },
  { // We Wish You a Merry Christmas (traditional English)
    bpm: 150, beatsPerBar: 3,
    melody: 'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 -:1',
    bass: 'G2 G2 C3 A2 D3 B2 C3 D3 G2 G2',
    pickup: 1,
  },
  { // Deck the Halls (traditional Welsh)
    bpm: 120, beatsPerBar: 4,
    melody: 'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2 '
      + 'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2 '
      + 'D4:1.5 E4:.5 F4:1 D4:1 E4:1.5 F4:.5 G4:1 D4:1 E4:.5 F#4:.5 G4:1 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2 '
      + 'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 E4:1 D4:1 C4:2',
    bass: 'C3 C3 G2 C3 C3 C3 G2 C3 G2 C3 D3 G2 C3 C3 F2 C3',
  },
];

const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function freq(name) {
  const m = name.match(/^([A-G]#?)(\d)$/);
  return 440 * 2 ** ((SEMI[m[1]] + (Number(m[2]) + 1) * 12 - 69) / 12);
}

function bell(f, t, dur) {
  for (const [mult, vol] of [[1, 0.22], [2, 0.07], [3.01, 0.03]]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = f * mult;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.4, dur * 1.6));
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + Math.max(0.45, dur * 1.7));
  }
}
function bass(f, t, dur) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur);
}

/** Turns a song into a list of {t, f, d, kind} events starting at time `start`. */
function schedule(song, start) {
  const beat = 60 / song.bpm;
  const ev = [];
  let t = start;
  for (const tok of song.melody.trim().split(/\s+/)) {
    const [n, b] = tok.split(':');
    const d = Number(b) * beat;
    if (n !== '-') ev.push({ t, f: freq(n), d, kind: 'bell' });
    t += d;
  }
  const end = t;
  let bt = start + (song.pickup || 0) * beat;
  for (const n of song.bass.trim().split(/\s+/)) {
    if (bt >= end) break;
    const d = song.beatsPerBar * beat;
    ev.push({ t: bt, f: freq(n), d, kind: 'bass' });
    bt += d;
  }
  return { ev: ev.sort((a, b) => a.t - b.t), end: end + beat * 2 };
}

function tick() {
  if (ctx.state !== 'running') { wake(ctx); return; }
  // schedule ~1.5 s ahead, refill when the song ends
  while (true) {
    if (!queue.length) {
      const s = schedule(SONGS[songIndex % SONGS.length], Math.max(nextTime, ctx.currentTime + 0.1));
      queue = s.ev;
      nextTime = s.end;
      songIndex++;
    }
    if (queue[0].t > ctx.currentTime + 1.5) break;
    const e = queue.shift();
    (e.kind === 'bell' ? bell : bass)(e.f, e.t, e.d);
  }
}

export const music = {
  get on() { return localStorage.getItem(KEY) === '1'; },
  start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    unlockIOSAudio();
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3500;
      master.connect(lp).connect(ctx.destination);
    }
    wake(ctx);
    // iOS needs a sound started right inside the tap: a tiny silent blip.
    const o = ctx.createOscillator(); const g0 = ctx.createGain(); g0.gain.value = 0.0001;
    o.connect(g0).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.05);
    if (!timer) { queue = []; nextTime = 0; timer = setInterval(tick, 200); tick(); }
  },
  stop() {
    clearInterval(timer);
    timer = null;
    queue = [];
    if (ctx) ctx.suspend();
    stopSilent();
  },
  toggle() {
    const on = !this.on;
    localStorage.setItem(KEY, on ? '1' : '0');
    if (on) this.start(); else this.stop();
    return on;
  },
};

// If music was on last time, start it at the first tap (iOS rule).
// (iOS counts 'touchend' and 'click' as real taps, not 'pointerdown'.)
if (music.on) {
  const first = () => {
    music.start();
    ['touchend', 'click'].forEach((t) => window.removeEventListener(t, first, true));
  };
  ['touchend', 'click'].forEach((t) => window.addEventListener(t, first, true));
}
// Pause when the app goes to the background.
document.addEventListener('visibilitychange', () => {
  if (!music.on || !ctx) return;
  if (document.hidden) { clearInterval(timer); timer = null; ctx.suspend(); } else music.start();
});
