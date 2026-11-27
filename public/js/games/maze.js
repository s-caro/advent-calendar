// Maze: swipe (or use the arrows) to guide the reindeer to the gift.
// Each swipe slides until the next crossing, so it is quick to play with one thumb.
export function create(area, p, ctx) {
  const n = Math.max(4, Math.min(p.size || 7, 12));
  // walls[y][x] = {n,e,s,w}
  const cells = Array.from({ length: n }, () => Array.from({ length: n }, () => ({ n: 1, e: 1, s: 1, w: 1, v: 0 })));
  const D = { n: [0, -1, 's'], s: [0, 1, 'n'], e: [1, 0, 'w'], w: [-1, 0, 'e'] };
  // depth-first carving
  const stack = [[0, 0]];
  cells[0][0].v = 1;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const opts = Object.entries(D).filter(([, [dx, dy]]) => cells[y + dy]?.[x + dx] && !cells[y + dy][x + dx].v);
    if (!opts.length) { stack.pop(); continue; }
    const [dir, [dx, dy, back]] = opts[Math.floor(Math.random() * opts.length)];
    cells[y][x][dir] = 0;
    cells[y + dy][x + dx][back] = 0;
    cells[y + dy][x + dx].v = 1;
    stack.push([x + dx, y + dy]);
  }
  const S = 10;
  let walls = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const c = cells[y][x];
    if (c.n) walls += `M${x * S} ${y * S}h${S}`;
    if (c.w) walls += `M${x * S} ${y * S}v${S}`;
    if (y === n - 1 && c.s) walls += `M${x * S} ${(y + 1) * S}h${S}`;
    if (x === n - 1 && c.e) walls += `M${(x + 1) * S} ${y * S}v${S}`;
  }
  area.innerHTML = `
    <svg class="maze" viewBox="-2 -2 ${n * S + 4} ${n * S + 4}">
      <rect x="-2" y="-2" width="${n * S + 4}" height="${n * S + 4}" rx="4" fill="#e8f1ff"/>
      <path d="${walls}" stroke="#264653" stroke-width="1.6" stroke-linecap="round"/>
      <g transform="translate(${(n - 1) * S + 1.5} ${(n - 1) * S + 1.5}) scale(${7 / 64})"><rect x="10" y="26" width="44" height="30" rx="3" fill="#e63946"/><rect x="8" y="18" width="48" height="10" rx="3" fill="#d62839"/><rect x="28" y="18" width="8" height="38" fill="#ffd166"/></g>
      <g class="maze-me"><circle r="3.4" fill="#8d5524"/><path d="M-2 -2.6l-2-3M-3 -4.5l-1.5 .3M2 -2.6l2-3M3 -4.5l1.5 .3" stroke="#5e3713" stroke-width=".8" stroke-linecap="round"/><circle cx="0" cy="1" r="1.1" fill="#e63946"/><circle cx="-1.2" cy="-.8" r=".5" fill="#fff"/><circle cx="1.2" cy="-.8" r=".5" fill="#fff"/></g>
    </svg>
    <div class="maze-pad">
      <button class="btn ghost" data-d="n" aria-label="Su">▲</button>
      <button class="btn ghost" data-d="w" aria-label="Sinistra">◀</button>
      <button class="btn ghost" data-d="s" aria-label="Giù">▼</button>
      <button class="btn ghost" data-d="e" aria-label="Destra">▶</button>
    </div>`;
  const me = area.querySelector('.maze-me');
  let px = 0;
  let py = 0;
  let done = false;
  const place = () => me.setAttribute('transform', `translate(${px * S + S / 2} ${py * S + S / 2})`);
  place();
  ctx.info('Porta la renna al regalo!');
  ctx.startTimer(p.timeLimit || 90);

  const openWays = (x, y) => Object.keys(D).filter((d) => !cells[y][x][d]);
  const move = (dir) => {
    if (done || cells[py][px][dir]) { ctx.sound.bad(); return; }
    // slide until a wall, a crossing or the goal
    do {
      px += D[dir][0];
      py += D[dir][1];
    } while (!cells[py][px][dir] && openWays(px, py).length === 2 && !(px === n - 1 && py === n - 1));
    ctx.sound.tap();
    place();
    if (px === n - 1 && py === n - 1) { done = true; setTimeout(ctx.win, 400); }
  };

  const pad = area.querySelector('.maze-pad');
  const onPad = (e) => { const b = e.target.closest('[data-d]'); if (b) move(b.dataset.d); };
  pad.addEventListener('click', onPad);

  const svg = area.querySelector('.maze');
  let sx = null;
  let sy = null;
  const down = (e) => { sx = e.clientX; sy = e.clientY; };
  const up = (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    sx = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n'));
  };
  svg.addEventListener('pointerdown', down);
  window.addEventListener('pointerup', up);
  const key = (e) => { const m = { ArrowUp: 'n', ArrowDown: 's', ArrowLeft: 'w', ArrowRight: 'e' }[e.key]; if (m) { e.preventDefault(); move(m); } };
  window.addEventListener('keydown', key);
  return { destroy() { window.removeEventListener('pointerup', up); window.removeEventListener('keydown', key); } };
}
