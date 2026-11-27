// Sliding puzzle: tap a tile next to the empty space to slide it.
import { tileSvg, fullSvg } from './tiles.js';
import { T } from '../texts.js';

export function create(area, p, ctx) {
  const n = p.size || 3;
  const N = n * n;
  let board = [...Array(N).keys()]; // board[pos] = tile; tile N-1 is the empty one
  let empty = N - 1;
  const neighbors = (pos) => {
    const x = pos % n; const y = Math.floor(pos / n);
    return [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n).map(([a, b]) => b * n + a);
  };
  // shuffle with random legal moves: always solvable
  let prev = -1;
  for (let k = 0; k < (p.shuffle || 40); k++) {
    const opts = neighbors(empty).filter((q) => q !== prev);
    const q = opts[Math.floor(Math.random() * opts.length)];
    [board[empty], board[q]] = [board[q], board[empty]];
    prev = empty; empty = q;
  }
  if (board.every((t, i) => t === i)) { const q = neighbors(empty)[0]; [board[empty], board[q]] = [board[q], board[empty]]; empty = q; }

  const tiles = Array.from({ length: N }, (_, t) => tileSvg(p.image, n, t));
  area.innerHTML = `<div class="puz-wrap"><div class="puz-ref">${fullSvg(p.image)}</div><div class="puz" style="--n:${n}"></div></div>`;
  const grid = area.querySelector('.puz');
  let moves = 0;
  const render = () => {
    grid.innerHTML = board.map((t, pos) => t === N - 1
      ? `<span class="puz-tile empty"></span>`
      : `<button class="puz-tile" data-pos="${pos}" aria-label="Tassello ${t + 1}">${tiles[t]}<i>${t + 1}</i></button>`).join('');
    ctx.info(`${T.moves}: ${moves}`);
  };
  render();
  ctx.startTimer(p.timeLimit || 180);
  const onTap = (e) => {
    const b = e.target.closest('[data-pos]');
    if (!b) return;
    const pos = Number(b.dataset.pos);
    if (!neighbors(empty).includes(pos)) { ctx.sound.bad(); return; }
    [board[empty], board[pos]] = [board[pos], board[empty]];
    empty = pos;
    moves++;
    ctx.sound.tap();
    render();
    if (board.every((t, i) => t === i)) { grid.classList.add('solved'); setTimeout(ctx.win, 600); }
  };
  grid.addEventListener('click', onTap);
  return { destroy() { grid.removeEventListener('click', onTap); } };
}
