// Connect the dots: tap the dots in order 1..N to draw a secret picture.
const SHAPES = {
  star: [[50, 5], [61, 38], [95, 38], [68, 58], [79, 92], [50, 72], [21, 92], [32, 58], [5, 38], [39, 38]],
  tree: [[50, 4], [66, 26], [58, 26], [76, 48], [66, 48], [88, 74], [56, 74], [56, 92], [44, 92], [44, 74], [12, 74], [34, 48], [24, 48], [42, 26], [34, 26]],
  heart: [[50, 28], [62, 12], [80, 8], [94, 22], [92, 44], [74, 66], [50, 90], [26, 66], [8, 44], [6, 22], [20, 8], [38, 12]],
  bell: [[50, 6], [62, 14], [68, 30], [70, 52], [84, 70], [16, 70], [30, 52], [32, 30], [38, 14]],
};

export function create(area, p, ctx) {
  const pts = SHAPES[p.shape] || SHAPES.star;
  let next = 0;
  let wrong = 0;
  area.innerHTML = `<svg class="dots" viewBox="-6 -6 112 112">
    <polyline class="dots-line" points="" fill="none"/>
    ${pts.map(([x, y], i) => `<g class="dot" data-i="${i}"><circle cx="${x}" cy="${y}" r="9" fill="transparent"/><circle class="dot-c" cx="${x}" cy="${y}" r="3.2"/><text x="${x + 4}" y="${y - 4}">${i + 1}</text></g>`).join('')}
  </svg>`;
  const line = area.querySelector('.dots-line');
  const svg = area.querySelector('svg');
  ctx.info(`1 → ${pts.length}`);
  ctx.startTimer(p.timeLimit || 60);
  const onTap = (e) => {
    const g = e.target.closest('.dot');
    if (!g) return;
    const i = Number(g.dataset.i);
    if (i !== next) {
      if (i < next) return;
      wrong++;
      ctx.sound.bad();
      g.classList.remove('shake'); void g.getBBox(); g.classList.add('shake');
      return;
    }
    ctx.sound.tap();
    g.classList.add('done');
    next++;
    const drawn = pts.slice(0, next);
    if (next === pts.length) drawn.push(pts[0]);
    line.setAttribute('points', drawn.map((q) => q.join(',')).join(' '));
    if (next === pts.length) { svg.classList.add('complete'); setTimeout(ctx.win, 700); }
  };
  svg.addEventListener('click', onTap);
  return { destroy() { svg.removeEventListener('click', onTap); } };
}
