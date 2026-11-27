// Quiz: multiple choice questions; need `need` right answers to win.
import { shuffle } from './runner.js';
import { T } from '../texts.js';

export function create(area, p, ctx) {
  const qs = shuffle(p.questions);
  const need = Math.min(p.need || qs.length, qs.length);
  let i = 0;
  let ok = 0;
  let timeout;
  const show = () => {
    ctx.info(`${T.quizNeed(need, qs.length)} · ${i + 1}/${qs.length}`);
    const q = qs[i];
    const opts = shuffle(q.options.map((text, idx) => ({ text, idx })));
    area.innerHTML = `<div class="quiz"><p class="quiz-q">${q.q}</p>
      <div class="quiz-opts">${opts.map((o) => `<button class="btn ghost quiz-opt" data-idx="${o.idx}">${o.text}</button>`).join('')}</div></div>`;
    area.querySelectorAll('.quiz-opt').forEach((b) => b.addEventListener('click', () => {
      if (area.querySelector('.quiz-opt.right, .quiz-opt.wrong')) return;
      const right = Number(b.dataset.idx) === q.correct;
      b.classList.add(right ? 'right' : 'wrong');
      if (!right) area.querySelector(`[data-idx="${q.correct}"]`).classList.add('right');
      if (right) { ok++; ctx.sound.good(); } else ctx.sound.bad();
      timeout = setTimeout(() => {
        i++;
        if (ok >= need) return ctx.win();
        if (ok + (qs.length - i) < need) return ctx.lose(T.quizScore(ok, qs.length));
        show();
      }, 900);
    }));
  };
  show();
  return { destroy() { clearTimeout(timeout); } };
}
