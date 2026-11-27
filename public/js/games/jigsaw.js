// Jigsaw: tap two tiles to swap them until the picture is complete.
import { tileSvg, fullSvg } from './tiles.js';
import { shuffle } from './runner.js';
import { T } from '../texts.js';

export function create(area, p, ctx) {
  const n = p.size || 3;
  const N = n * n;
  let board;
  do { board = shuffle([...Array(N).keys()]); } while (board.filter((t, i) => t === i).length > Math.floor(N / 4));
  const tiles = Array.from({ length: N }, (_, t) => tileSvg(p.image, n, t));
  area.innerHTML = `<div class="puz-wrap"><div class="puz-ref">${fullSvg(p.image)}</div><div class="puz jig" style="--n:${n}"></div></div>`;
  const grid = area.querySelector('.puz');
  let sel = null;
  let moves = 0;
  const showRight = !!p.easyMode;
  const render = () => {
    grid.innerHTML = board.map((t, pos) => `<button class="puz-tile ${sel === pos ? 'sel' : ''} ${showRight && t === pos ? 'ok' : ''}" data-pos="${pos}" aria-label="Tassello">${tiles[t]}</button>`).join('');
    ctx.info(`${T.moves}: ${moves}`);
  };
  render();
  ctx.startTimer(p.timeLimit || 180);
  const onTap = (e) => {
    const b = e.target.closest('[data-pos]');
    if (!b) return;
    const pos = Number(b.dataset.pos);
    ctx.sound.tap();
    if (sel === null) { sel = pos; render(); return; }
    if (sel !== pos) { [board[sel], board[pos]] = [board[pos], board[sel]]; moves++; }
    sel = null;
    render();
    if (board.every((t, i) => t === i)) { grid.classList.add('solved'); setTimeout(ctx.win, 600); }
  };
  grid.addEventListener('click', onTap);
  return { destroy() { grid.removeEventListener('click', onTap); } };
}
