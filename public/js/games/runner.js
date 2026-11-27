// The frame around every minigame: rules screen, start ticket from the server,
// timer, lose screen with retry, easy mode after 3 failed tries, win report.
import { T } from '../texts.js';
import { api } from '../api.js';
import { icon } from '../art.js';
import { sound } from '../sound.js';

const GAME_ICONS = {
  memory: 'ornament', slide: 'house', catch: 'sled', wordsearch: 'snowflake', anagram: 'bell', spot: 'lantern',
  maze: 'mitten', dots: 'star', quiz: 'cookie', simon: 'bow', jigsaw: 'tree', hangman: 'snowman', finale: 'gift',
};
const EASY_AFTER = 3;

const loaders = {
  memory: () => import('./memory.js'), slide: () => import('./slide.js'), catch: () => import('./catch.js'),
  wordsearch: () => import('./wordsearch.js'), anagram: () => import('./anagram.js'), spot: () => import('./spot.js'),
  maze: () => import('./maze.js'), dots: () => import('./dots.js'), quiz: () => import('./quiz.js'),
  simon: () => import('./simon.js'), jigsaw: () => import('./jigsaw.js'), hangman: () => import('./hangman.js'),
};

/**
 * Runs the minigame of a day inside `root`. Returns a cleanup function.
 * day = { day, game, params, easy }, opts = { user, onWin(word) }
 */
export function runGame(root, day, { user, onWin }) {
  const failKey = `advent-fails:${user}:${day.day}`;
  let fails = Number(localStorage.getItem(failKey) || 0);
  let ticket = null;
  let current = null; // running game instance
  let timer = null;
  let alive = true;
  const steps = day.game === 'finale' ? day.params.steps : [{ game: day.game, params: day.params, easy: day.easy }];
  let stepIndex = 0;

  const easyMode = () => fails >= EASY_AFTER;

  function stop() {
    if (timer) { timer.stop(); timer = null; }
    if (current) { try { current.destroy?.(); } catch { /* ignore */ } current = null; }
  }

  function showRules() {
    stop();
    document.body.classList.remove('playing');
    const info = T.games[day.game] || { name: T.minigame, rules: '' };
    root.innerHTML = `
      <div class="paper rules-card" style="margin-top:14px">
        ${icon(GAME_ICONS[day.game] || 'gift', 'big')}
        <h2 class="h-title" style="color:var(--red);text-shadow:none;font-size:32px">${info.name}</h2>
        <p>${info.rules}</p>
        ${steps.length > 1 ? `<p><b>${steps.map((s) => T.games[s.game].name).join(' · ')}</b></p>` : ''}
        ${easyMode() ? `<p class="easy-note">${T.easyOn}</p>` : ''}
      </div>
      <div class="actions"><button class="btn red" data-start>${icon('star')}${T.start}</button></div>`;
    root.querySelector('[data-start]').addEventListener('click', start);
  }

  async function start() {
    sound.tap();
    if (!ticket) {
      const r = await api(`/api/day/${day.day}/start`, {});
      if (!r.ok) { root.querySelector('.msg')?.remove(); root.insertAdjacentHTML('beforeend', `<p class="msg err" style="text-align:center">${T.networkError}</p>`); return; }
      ticket = r.data.ticket;
    }
    stepIndex = 0;
    playStep();
  }

  async function playStep() {
    stop();
    const step = steps[stepIndex];
    const params = { ...step.params, ...(easyMode() ? step.easy : {}), easyMode: easyMode() };
    document.body.classList.add('playing');
    window.scrollTo(0, 0);
    root.innerHTML = `
      <div class="game-bar">
        ${steps.length > 1 ? `<span class="pill">${T.step(stepIndex + 1, steps.length)}</span>` : ''}
        <span class="info" aria-live="polite"></span>
        <div class="timer" hidden><span></span></div>
      </div>
      <div class="game-area"></div>`;
    const area = root.querySelector('.game-area');
    const infoEl = root.querySelector('.info');
    const mod = await loaders[step.game]();
    if (!alive) return;
    const ctx = {
      sound,
      reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      info: (html) => { infoEl.innerHTML = html; },
      win: () => finishStep(),
      lose: (reason) => lose(reason),
      startTimer: (sec) => { timer = makeTimer(root.querySelector('.timer'), sec, () => lose('time')); },
    };
    current = mod.create(area, params, ctx);
  }

  function finishStep() {
    stop();
    sound.good();
    if (stepIndex < steps.length - 1) {
      stepIndex++;
      root.innerHTML = `<div class="paper lose-card" style="margin-top:14px">${icon('star', 'big')}<h2 class="h-title" style="color:var(--green);text-shadow:none">${T.stepDone}</h2></div>
        <div class="actions"><button class="btn green" data-next>${T.next}</button></div>`;
      document.body.classList.remove('playing');
      root.querySelector('[data-next]').addEventListener('click', playStep);
      return;
    }
    reportWin();
  }

  async function reportWin(tries = 0) {
    document.body.classList.remove('playing');
    const r = await api(`/api/day/${day.day}/win`, { ticket });
    if (r.ok) { localStorage.removeItem(failKey); onWin(r.data.word); return; }
    if (r.data?.error === 'too_fast' && tries < 10) {
      root.innerHTML = `<div class="paper lose-card" style="margin-top:14px"><p><b>${T.tooFast}</b></p></div>`;
      setTimeout(() => alive && reportWin(tries + 1), 3000);
      return;
    }
    if (r.data?.error === 'bad_ticket' || r.data?.error === 'ticket_expired') { ticket = null; }
    root.innerHTML = `<div class="paper lose-card" style="margin-top:14px"><p>${T.networkError}</p></div>
      <div class="actions"><button class="btn" data-again>${T.retry}</button></div>`;
    root.querySelector('[data-again]').addEventListener('click', () => (ticket ? reportWin() : showRules()));
  }

  function lose(reason) {
    stop();
    sound.bad();
    fails++;
    localStorage.setItem(failKey, String(fails));
    document.body.classList.remove('playing');
    const why = reason === 'time' ? T.timeUp : reason === 'lives' ? T.lostLives : (reason || '');
    root.innerHTML = `
      <div class="paper lose-card" style="margin-top:14px">
        ${icon('snowman', 'big')}
        <h2 class="h-title" style="color:var(--red);text-shadow:none">${T.lost}</h2>
        <p><b>${why}</b></p>
        ${fails === EASY_AFTER ? `<p class="easy-note">${T.easyOn}</p>` : ''}
      </div>
      <div class="actions"><button class="btn red" data-retry>${T.retry}</button></div>`;
    root.querySelector('[data-retry]').addEventListener('click', () => { sound.tap(); playStep(); });
  }

  showRules();
  return () => { alive = false; stop(); document.body.classList.remove('playing'); };
}

/** A countdown bar. Uses requestAnimationFrame + the real clock. */
function makeTimer(el, seconds, onEnd) {
  el.hidden = false;
  const bar = el.querySelector('span');
  const end = performance.now() + seconds * 1000;
  let raf;
  const tick = () => {
    const left = Math.max(0, end - performance.now());
    bar.style.transform = `scaleX(${left / (seconds * 1000)})`;
    el.classList.toggle('low', left < 10000);
    if (left <= 0) { onEnd(); return; }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return {
    stop: () => cancelAnimationFrame(raf),
    left: () => Math.max(0, end - performance.now()) / 1000,
  };
}

// Shared helpers for the games.
export function shuffle(arr, rnd = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
