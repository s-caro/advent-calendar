// Catch the gifts: drag the sled, catch the falling presents, avoid the coal.
import { T } from '../texts.js';

export function create(area, p, ctx) {
  const target = p.target || 15;
  const speed = p.speed || 1;
  area.innerHTML = '<canvas class="catch"></canvas>';
  const canvas = area.querySelector('canvas');
  const g = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0; let H = 0;
  const resize = () => {
    const r = area.getBoundingClientRect();
    W = Math.max(200, r.width); H = Math.max(260, r.height);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const sled = { x: W / 2, w: Math.min(96, W * 0.26) };
  let items = [];
  let score = 0;
  let spawnIn = 0;
  let last = performance.now();
  let raf;
  let over = false;
  const colors = ['#e63946', '#2a9d8f', '#ffd166', '#4361ee', '#ef476f'];
  const info = () => ctx.info(`${T.caught}: ${score} / ${target}`);
  info();
  ctx.startTimer(p.duration || 45);

  const setX = (clientX) => { const r = canvas.getBoundingClientRect(); sled.x = Math.max(sled.w / 2, Math.min(W - sled.w / 2, clientX - r.left)); };
  const onMove = (e) => { e.preventDefault(); setX(e.clientX); };
  canvas.addEventListener('pointerdown', onMove);
  canvas.addEventListener('pointermove', onMove);
  const noScroll = (e) => e.preventDefault();
  canvas.addEventListener('touchmove', noScroll, { passive: false });
  window.addEventListener('resize', resize);

  const drawGift = (it) => {
    const s = it.s;
    g.fillStyle = it.c; g.fillRect(it.x - s / 2, it.y - s / 2, s, s);
    g.fillStyle = '#fff3b0'; g.fillRect(it.x - s * 0.1, it.y - s / 2, s * 0.2, s); g.fillRect(it.x - s / 2, it.y - s * 0.1, s, s * 0.2);
    g.beginPath(); g.arc(it.x - s * 0.15, it.y - s / 2 - 3, 5, 0, 7); g.arc(it.x + s * 0.15, it.y - s / 2 - 3, 5, 0, 7); g.fill();
  };
  const drawCoal = (it) => {
    g.fillStyle = '#222'; g.beginPath(); g.arc(it.x, it.y, it.s / 2, 0, 7); g.fill();
    g.fillStyle = '#555'; g.beginPath(); g.arc(it.x - 4, it.y - 4, 3, 0, 7); g.fill();
  };
  const drawSled = () => {
    const y = H - 34; const w = sled.w; const x = sled.x;
    g.fillStyle = '#e63946'; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - 18, w, 24, 8) : g.rect(x - w / 2, y - 18, w, 24); g.fill();
    g.strokeStyle = '#ffd166'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - w / 2 - 4, y + 14); g.lineTo(x + w / 2, y + 14); g.quadraticCurveTo(x + w / 2 + 12, y + 14, x + w / 2 + 10, y + 2); g.stroke();
    g.beginPath(); g.moveTo(x - w / 3, y + 6); g.lineTo(x - w / 3, y + 14); g.moveTo(x + w / 3, y + 6); g.lineTo(x + w / 3, y + 14); g.stroke();
  };

  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    spawnIn -= dt;
    if (spawnIn <= 0) {
      const coal = Math.random() < 0.22;
      items.push({ x: 20 + Math.random() * (W - 40), y: -20, s: coal ? 26 : 30, v: (150 + Math.random() * 90) * speed * (H / 600 + 0.4), coal, c: colors[Math.floor(Math.random() * colors.length)] });
      spawnIn = (0.55 + Math.random() * 0.35) / speed;
    }
    const sy = H - 44;
    for (const it of items) {
      it.y += it.v * dt;
      if (!it.done && it.y > sy - 14 && it.y < sy + 14 && Math.abs(it.x - sled.x) < sled.w / 2 + it.s / 3) {
        it.done = true;
        if (it.coal) { score = Math.max(0, score - 1); ctx.sound.bad(); } else { score++; ctx.sound.tap(); }
        info();
        if (score >= target && !over) { over = true; ctx.win(); return; }
      }
    }
    items = items.filter((it) => !it.done && it.y < H + 30);
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(232,241,255,.9)'; g.fillRect(0, H - 12, W, 12);
    items.forEach((it) => (it.coal ? drawCoal(it) : drawGift(it)));
    drawSled();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return {
    destroy() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('touchmove', noScroll);
      window.removeEventListener('resize', resize);
    },
  };
}
