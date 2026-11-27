// Memory: flip two cards at a time, find all the pairs before time runs out.
import { icon, MEMORY_SETS } from '../art.js';
import { shuffle } from './runner.js';

export function create(area, p, ctx) {
  const set = MEMORY_SETS[p.set] || MEMORY_SETS.xmas;
  const pairs = Math.min(p.pairs || 6, set.length);
  const names = shuffle(set).slice(0, pairs);
  const cards = shuffle([...names, ...names]);
  const cols = cards.length <= 8 ? 4 : cards.length <= 12 ? 4 : 4;
  area.innerHTML = `<div class="mem-grid" style="grid-template-columns:repeat(${cols},1fr)">${cards.map((n, i) =>
    `<button class="mem-card" data-i="${i}" aria-label="Carta ${i + 1}"><span class="mem-inner"><span class="mem-back">${icon('snowflake')}</span><span class="mem-front">${icon(n)}</span></span></button>`).join('')}</div>`;
  const grid = area.querySelector('.mem-grid');
  let open = [];
  let found = 0;
  let busy = false;
  const update = () => ctx.info(`Coppie: ${found} / ${pairs}`);
  update();
  ctx.startTimer(p.timeLimit || 90);

  const onTap = (e) => {
    const btn = e.target.closest('.mem-card');
    if (!btn || busy || btn.classList.contains('flipped')) return;
    ctx.sound.tap();
    btn.classList.add('flipped');
    open.push(btn);
    if (open.length < 2) return;
    const [a, b] = open;
    open = [];
    if (cards[a.dataset.i] === cards[b.dataset.i]) {
      a.classList.add('matched'); b.classList.add('matched');
      found++;
      ctx.sound.good();
      update();
      if (found === pairs) setTimeout(ctx.win, 500);
    } else {
      busy = true;
      setTimeout(() => { a.classList.remove('flipped'); b.classList.remove('flipped'); busy = false; }, 750);
    }
  };
  grid.addEventListener('click', onTap);
  return { destroy() { grid.removeEventListener('click', onTap); } };
}
