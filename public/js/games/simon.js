// Simon: watch the lit ornaments, repeat the sequence. It grows each round.
import { T } from '../texts.js';

const COLORS = ['#e63946', '#2a9d8f', '#ffd166', '#4361ee'];

export function create(area, p, ctx) {
  const length = p.length || 6;
  const seq = Array.from({ length }, () => Math.floor(Math.random() * 4));
  area.innerHTML = `<p class="simon-msg"></p><div class="simon">${COLORS.map((c, i) => `
    <button class="simon-ball" data-i="${i}" style="--c:${c}" aria-label="Pallina ${i + 1}">
      <svg viewBox="0 0 64 64"><rect x="27" y="4" width="10" height="7" rx="2" fill="#ffd166"/><circle cx="32" cy="38" r="24" fill="${c}"/><circle cx="23" cy="30" r="5" fill="#fff" opacity=".45"/></svg>
    </button>`).join('')}</div>`;
  const msg = area.querySelector('.simon-msg');
  const balls = [...area.querySelectorAll('.simon-ball')];
  let round = 1;
  let pos = 0;
  let listening = false;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  const flash = (i, ms = 380) => {
    balls[i].classList.add('lit');
    ctx.sound.note(i);
    later(() => balls[i].classList.remove('lit'), ms);
  };
  const play = () => {
    listening = false;
    msg.textContent = T.simonWatch;
    ctx.info(T.simonRound(round, length));
    const speed = Math.max(420, 750 - round * 40);
    for (let k = 0; k < round; k++) later(() => flash(seq[k], speed * 0.6), 700 + k * speed);
    later(() => { listening = true; pos = 0; msg.textContent = T.simonYou; }, 700 + round * speed);
  };
  const onTap = (e) => {
    const b = e.target.closest('.simon-ball');
    if (!b || !listening) return;
    const i = Number(b.dataset.i);
    flash(i, 200);
    if (i !== seq[pos]) { listening = false; later(() => ctx.lose(T.lostLives), 300); return; }
    pos++;
    if (pos === round) {
      listening = false;
      if (round === length) { later(ctx.win, 400); return; }
      round++;
      later(play, 500);
    }
  };
  area.addEventListener('click', onTap);
  play();
  return { destroy() { timers.forEach(clearTimeout); area.removeEventListener('click', onTap); } };
}
