// Word search: drag across the letters (or tap first and last letter).
import { T } from '../texts.js';

const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]]; // right, down, diagonal down, diagonal up
const ALPHA = 'AEIOULNRSTCMPDGBVZ';
const COLORS = ['#ffd166', '#4fd1c5', '#ff6b8b', '#a0c4ff', '#caffbf', '#ffadad', '#bdb2ff', '#fdffb6'];

function build(words, n) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const g = Array.from({ length: n }, () => Array(n).fill(''));
    const placed = [];
    let ok = true;
    for (const w of [...words].sort((a, b) => b.length - a.length)) {
      let done = false;
      for (let t = 0; t < 300 && !done; t++) {
        const [dx, dy] = DIRS[Math.floor(Math.random() * DIRS.length)];
        const x0 = Math.floor(Math.random() * n);
        const y0 = Math.floor(Math.random() * n);
        const x1 = x0 + dx * (w.length - 1);
        const y1 = y0 + dy * (w.length - 1);
        if (x1 < 0 || x1 >= n || y1 < 0 || y1 >= n) continue;
        let fits = true;
        for (let i = 0; i < w.length; i++) {
          const c = g[y0 + dy * i][x0 + dx * i];
          if (c && c !== w[i]) { fits = false; break; }
        }
        if (!fits) continue;
        for (let i = 0; i < w.length; i++) g[y0 + dy * i][x0 + dx * i] = w[i];
        placed.push({ w, x0, y0, x1, y1 });
        done = true;
      }
      if (!done) { ok = false; break; }
    }
    if (!ok) continue;
    for (const row of g) for (let x = 0; x < n; x++) if (!row[x]) row[x] = ALPHA[Math.floor(Math.random() * ALPHA.length)];
    return { g, placed };
  }
  throw new Error('grid');
}

export function create(area, p, ctx) {
  const words = p.words.map((w) => w.toUpperCase());
  const n = Math.max(p.size || 8, Math.max(...words.map((w) => w.length)));
  const { g, placed } = build(words, n);
  const found = new Set();
  area.innerHTML = `
    <div class="ws-grid" style="--n:${n}">${g.flat().map((c, i) => `<span class="ws-cell" data-x="${i % n}" data-y="${Math.floor(i / n)}">${c}</span>`).join('')}</div>
    <div class="ws-words">${words.map((w) => `<span class="ws-word" data-w="${w}">${w}</span>`).join('')}</div>`;
  const grid = area.querySelector('.ws-grid');
  const cellAt = (x, y) => grid.children[y * n + x];
  const info = () => ctx.info(T.wordsFound(found.size, words.length));
  info();
  ctx.startTimer(p.timeLimit || 180);
  if (p.showFirst) placed.forEach((pl) => cellAt(pl.x0, pl.y0).classList.add('first'));

  let start = null;
  let anchor = null; // for tap-tap selection
  let current = [];
  const lineCells = (a, b) => {
    const dx = b.x - a.x; const dy = b.y - a.y;
    const len = Math.max(Math.abs(dx), Math.abs(dy));
    if (len === 0) return [a];
    if (dx !== 0 && dy !== 0 && Math.abs(dx) !== Math.abs(dy)) return null;
    const sx = Math.sign(dx); const sy = Math.sign(dy);
    return Array.from({ length: len + 1 }, (_, i) => ({ x: a.x + sx * i, y: a.y + sy * i }));
  };
  const paint = (cells) => {
    current.forEach((c) => cellAt(c.x, c.y).classList.remove('sel'));
    current = cells || [];
    current.forEach((c) => cellAt(c.x, c.y).classList.add('sel'));
  };
  const cellFromEvent = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || !el.classList.contains('ws-cell')) return null;
    return { x: Number(el.dataset.x), y: Number(el.dataset.y) };
  };
  const check = (cells) => {
    if (!cells || cells.length < 2) return false;
    const s = cells.map((c) => g[c.y][c.x]).join('');
    const r = [...s].reverse().join('');
    const w = words.find((x) => !found.has(x) && (x === s || x === r));
    if (!w) return false;
    found.add(w);
    const color = COLORS[found.size % COLORS.length];
    cells.forEach((c) => { const el = cellAt(c.x, c.y); el.classList.add('found'); el.style.setProperty('--fc', color); el.classList.remove('first'); });
    const chip = area.querySelector(`[data-w="${w}"]`);
    chip.classList.add('found'); chip.style.setProperty('--fc', color);
    ctx.sound.good();
    info();
    if (found.size === words.length) setTimeout(ctx.win, 500);
    return true;
  };

  const down = (e) => {
    const c = cellFromEvent(e);
    if (!c) return;
    e.preventDefault();
    start = c;
    paint([c]);
  };
  const move = (e) => {
    if (!start) return;
    e.preventDefault();
    const c = cellFromEvent(e);
    if (c) paint(lineCells(start, c) || current);
  };
  const up = (e) => {
    if (!start) return;
    const c = cellFromEvent(e) || current[current.length - 1] || start;
    const sameCell = c.x === start.x && c.y === start.y;
    if (sameCell) {
      // tap-tap mode
      if (anchor && !(anchor.x === c.x && anchor.y === c.y)) {
        const cells = lineCells(anchor, c);
        cellAt(anchor.x, anchor.y).classList.remove('anchor');
        anchor = null;
        if (!check(cells)) ctx.sound.bad();
        paint([]);
      } else {
        if (anchor) cellAt(anchor.x, anchor.y).classList.remove('anchor');
        anchor = c;
        cellAt(c.x, c.y).classList.add('anchor');
        paint([]);
        ctx.sound.tap();
      }
    } else {
      if (anchor) { cellAt(anchor.x, anchor.y).classList.remove('anchor'); anchor = null; }
      if (!check(lineCells(start, c))) ctx.sound.bad();
      paint([]);
    }
    start = null;
  };
  grid.addEventListener('pointerdown', down);
  grid.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  // iOS: stop the page from scrolling while dragging on the grid
  const noScroll = (e) => e.preventDefault();
  grid.addEventListener('touchmove', noScroll, { passive: false });
  return {
    destroy() {
      window.removeEventListener('pointerup', up);
      grid.removeEventListener('touchmove', noScroll);
    },
  };
}
