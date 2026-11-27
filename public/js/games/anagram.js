// Anagram: tap the scrambled letters in the right order to rebuild the word.
import { shuffle } from './runner.js';
import { T } from '../texts.js';

export function create(area, p, ctx) {
  const words = p.words.map((w) => w.toUpperCase());
  let wi = 0;
  let typed = [];
  let letters = [];
  let fails = 0;
  const scramble = (w) => {
    let s;
    do { s = shuffle(w.split('')); } while (s.join('') === w && w.length > 1);
    return s;
  };
  const render = () => {
    const w = words[wi];
    const reveal = p.revealFirst || fails >= 3 ? 1 : 0;
    ctx.info(T.anagramWord(wi + 1, words.length));
    area.innerHTML = `
      <div class="ana">
        <div class="ana-slots">${w.split('').map((c, i) => `<span class="ana-slot ${typed[i] !== undefined ? 'filled' : ''} ${i < reveal ? 'hint' : ''}">${typed[i] !== undefined ? letters[typed[i]] : (i < reveal ? `<small>${c}</small>` : '')}</span>`).join('')}</div>
        <div class="ana-letters">${letters.map((c, i) => `<button class="ana-letter" data-i="${i}" ${typed.includes(i) ? 'disabled' : ''}>${c}</button>`).join('')}</div>
        <div class="ana-tools"><button class="btn ghost small" data-clear>${T.clear}</button><button class="btn ghost small" data-shuffle>${T.shuffle}</button></div>
      </div>`;
  };
  const newWord = () => { typed = []; letters = scramble(words[wi]); fails = 0; render(); };
  const onTap = (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.clear !== undefined) { typed = []; render(); return; }
    if (t.dataset.shuffle !== undefined) { typed = []; letters = scramble(words[wi]); render(); return; }
    if (t.dataset.i === undefined) return;
    ctx.sound.tap();
    typed.push(Number(t.dataset.i));
    render();
    const w = words[wi];
    if (typed.length === w.length) {
      const guess = typed.map((i) => letters[i]).join('');
      if (guess === w) {
        ctx.sound.good();
        area.querySelector('.ana-slots').classList.add('ok');
        setTimeout(() => { wi++; if (wi === words.length) ctx.win(); else newWord(); }, 600);
      } else {
        ctx.sound.bad();
        fails++;
        const slots = area.querySelector('.ana-slots');
        slots.classList.add('shake');
        setTimeout(() => { typed = []; render(); }, 500);
      }
    }
  };
  area.addEventListener('click', onTap);
  newWord();
  return { destroy() { area.removeEventListener('click', onTap); } };
}
