// iPhone audio helpers. On iOS, Web Audio is silenced by the ring/silent
// switch and only starts inside a real tap. Two fixes, both run on a tap:
//  1. navigator.audioSession.type = 'playback' (Safari 16.4+): treat our sound
//     as media, so it plays even when the phone is on silent (like a video).
//  2. Play a tiny silent looping <audio> element: older iOS versions then
//     switch to the "media" audio session too.
let silent = null;

function silentWavUrl() {
  const rate = 8000; const n = rate / 2; // 0.5 s of silence
  const buf = new ArrayBuffer(44 + n);
  const v = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  w(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

/** Call this synchronously inside a tap/click handler. */
export function unlockIOSAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* not supported */ }
  try {
    if (!silent) {
      silent = document.createElement('audio');
      silent.src = silentWavUrl();
      silent.loop = true;
      silent.setAttribute('playsinline', '');
      silent.setAttribute('x-webkit-airplay', 'deny');
      silent.preload = 'auto';
      silent.volume = 0.01;
    }
    const p = silent.play();
    if (p && p.catch) p.catch(() => {});
  } catch { /* ignore */ }
}

export function stopSilent() {
  if (silent) silent.pause();
}

/** Make sure an AudioContext is running (iOS can leave it "suspended" or "interrupted"). */
export function wake(ctx) {
  if (ctx && ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
}
