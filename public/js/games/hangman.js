// Hangman ("L'impiccato", with a melting snowman): guess the word letter by letter.
import { T } from '../texts.js';

const KEYS = 'QWERTYUIOPASDFGHJKLZXCVBNM'.split('');

export function create(area, p, ctx) {
  const words = p.words.map((x) => ({ w: x.w.toUpperCase(), h: x.h || '' }));
  const maxLives = p.lives || 6;
  let wi = 0;
  let guessed;
  let lives;
  let timer;
  const start = () => {
    guessed = new Set(p.revealVowels ? ['A', 'E', 'I', 'O', 'U'].filter((v) => words[wi].w.includes(v)) : []);
    lives = maxLives;
    render();
  };
  const snowman = () => {
    const parts = Math.round((lives / maxLives) * 5); // 5 parts drawn while lives remain
    return `<svg class="hm-snow" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="46" r="13" fill="#fff" opacity="${parts >= 1 ? 1 : 0.15}"/>
      <circle cx="32" cy="25" r="9" fill="#fff" opacity="${parts >= 2 ? 1 : 0.15}"/>
      ${parts >= 3 ? '<path d="M24 12h16l-2-9H26z" fill="#264653"/><rect x="21" y="12" width="22" height="3" fill="#264653"/>' : ''}
      ${parts >= 4 ? '<path d="M24 32h16" stroke="#e63946" stroke-width="4" stroke-linecap="round"/>' : ''}
      ${parts >= 5 ? '<circle cx="29" cy="23" r="1.4" fill="#223"/><circle cx="35" cy="23" r="1.4" fill="#223"/><path d="M32 26l7 2-7 1z" fill="#f77f00"/>' : ''}
    </svg>`;
  };
  const render = () => {
    const { w, h } = words[wi];
    ctx.info(`${T.hangWord(wi + 1, words.length)} · ${T.lives}: ${'❄️'.repeat(lives)}`);
    area.innerHTML = `
      <div class="hm">
        ${snowman()}
        ${h ? `<p class="hm-hint">${h}</p>` : ''}
        <div class="hm-word">${w.split(' ').map((part) => `<span class="hm-part">${part.split('').map((c) => `<span class="hm-l ${guessed.has(c) ? 'on' : ''}">${guessed.has(c) ? c : ''}</span>`).join('')}</span>`).join('')}</div>
        <div class="hm-keys">${KEYS.map((k) => `<button class="hm-key ${guessed.has(k) ? (w.includes(k) ? 'ok' : 'no') : ''}" data-k="${k}" ${guessed.has(k) ? 'disabled' : ''}>${k}</button>`).join('')}</div>
      </div>`;
  };
  const onTap = (e) => {
    const b = e.target.closest('[data-k]');
    if (!b || b.disabled) return;
    const k = b.dataset.k;
    const w = words[wi].w;
    guessed.add(k);
    if (w.includes(k)) ctx.sound.good(); else { ctx.sound.bad(); lives--; }
    render();
    const done = w.replace(/ /g, '').split('').every((c) => guessed.has(c));
    if (done) {
      area.querySelector('.hm-word').classList.add('solved');
      timer = setTimeout(() => { wi++; if (wi === words.length) ctx.win(); else start(); }, 900);
    } else if (lives <= 0) {
      timer = setTimeout(() => ctx.lose(T.hangLost(w)), 500);
    }
  };
  area.addEventListener('click', onTap);
  start();
  return { destroy() { clearTimeout(timer); area.removeEventListener('click', onTap); } };
}
