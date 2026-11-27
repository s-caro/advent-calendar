// Main app: a tiny hash router with the pages
//   #/                home (rules)
//   #/entra/<user>    login
//   #/calendario      the calendar of the logged-in user
//   #/porta/<n>       a day (riddle or minigame)
//   #/admin           admin area (Susanna only)
import { T, USER_STYLE, formatDate } from './texts.js';
import { api, getPreview, setPreview, withPreview } from './api.js';
import { icon, doorIcon, sceneTree, ICONS } from './art.js';
import { sound } from './sound.js';
import { music } from './music.js';
import { runGame } from './games/runner.js';
import { renderAdmin } from './admin.js';

const app = document.getElementById('app');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let me = null; // { role, user, name }
let cleanup = null;

// ---------- helpers ----------
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };

export function toast(text, ms = 2600) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), ms);
}

function setAccent(user) {
  const s = USER_STYLE[user];
  // Each girl's page uses her own heart as the Home Screen icon
  // (iPhone reads it when she taps Share -> Add to Home Screen).
  const link = document.querySelector('link[rel="apple-touch-icon"]');
  if (link) link.href = s ? s.homeIcon : '/icons/apple-touch-icon.png';
  document.documentElement.style.setProperty('--accent', s ? s.accent : '#ffd166');
  document.documentElement.style.setProperty('--accent2', s ? s.accent2 : '#fff3b0');
}

function soundButton() {
  return `<button class="icon-btn" data-music aria-pressed="${music.on}" aria-label="${music.on ? T.musicOn : T.musicOff}"><span class="note ${music.on ? '' : 'off'}">♫</span></button>` + `<button class="icon-btn" data-sound aria-pressed="${sound.on}" aria-label="${sound.on ? T.soundOn : T.soundOff}">${sound.on ? '🔊' : '🔇'}</button>`;
}
function bindSound(root) {
  root.querySelectorAll('[data-music]').forEach((b) => b.addEventListener('click', () => {
    const on = music.toggle();
    b.querySelector('.note').classList.toggle('off', !on);
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', on ? T.musicOn : T.musicOff);
    toast(on ? T.musicOn : T.musicOff, 1500);
  }));
  root.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => {
    sound.on = !sound.on;
    b.textContent = sound.on ? '🔊' : '🔇';
    b.setAttribute('aria-pressed', sound.on);
    b.setAttribute('aria-label', sound.on ? T.soundOn : T.soundOff);
    sound.tap();
  }));
}

function testBanner() {
  const p = getPreview();
  if (!p || me?.role !== 'admin') return '';
  return `<div class="test-banner">${esc(T.admin.testBanner(USER_STYLE[p.user].name, p.date))}<button data-exit-test>${T.admin.exitTest}</button></div>`;
}
function bindBanner() {
  app.querySelector('[data-exit-test]')?.addEventListener('click', () => { setPreview(null); go('#/admin'); });
}

/** Who is the calendar for: the logged-in user, or the admin's preview user. */
function currentUser() {
  if (me?.role === 'user') return me.user;
  if (me?.role === 'admin') return getPreview()?.user || null;
  return null;
}

// ---------- snow ----------
function makeSnow() {
  if (reduced) return;
  const box = document.querySelector('.snow');
  const n = window.innerWidth < 500 ? 28 : 45;
  let html = '';
  for (let i = 0; i < n; i++) {
    const size = 2 + Math.random() * 4;
    html += `<span class="flake" style="left:${Math.random() * 100}%;width:${size}px;height:${size}px;opacity:${0.4 + Math.random() * 0.5};animation-duration:${8 + Math.random() * 10}s;animation-delay:${-Math.random() * 18}s;--drift:${(Math.random() * 60 - 30).toFixed(0)}px"></span>`;
  }
  box.innerHTML = html;
}

// ---------- confetti + reveal ----------
export function confetti() {
  if (reduced) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#ffd166', '#e63946', '#2a9d8f', '#fff', '#ef476f', '#4fd1c5'];
  let html = '';
  for (let i = 0; i < 70; i++) {
    html += `<i style="left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-duration:${1.8 + Math.random() * 1.6}s;animation-delay:${Math.random() * 0.4}s;--dx:${(Math.random() * 120 - 60).toFixed(0)}px;--rot:${(Math.random() * 720).toFixed(0)}deg"></i>`;
  }
  box.innerHTML = html;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4000);
}

export function reveal(day, word) {
  sound.win();
  confetti();
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.innerHTML = `
    <div class="reveal">
      <div class="gift-open">${icon(doorIcon(day))}</div>
      <div class="paper">
        <h2 class="h-title">${T.revealTitle}</h2>
        <p>${T.revealText}</p>
        <p class="word-big">${esc(word)}</p>
        <p><b>${T.revealTell}</b></p>
      </div>
      <div style="margin-top:18px"><button class="btn" data-back>${T.backToCalendar}</button></div>
    </div>`;
  document.body.appendChild(ov);
  document.body.classList.remove('playing');
  ov.querySelector('[data-back]').addEventListener('click', () => { ov.remove(); go('#/calendario'); });
  ov.querySelector('[data-back]').focus();
}

// ---------- pages ----------
function renderHome() {
  setAccent(null);
  const logged = me?.role === 'user' ? me.user : null;
  const userBtn = (u, cls) => logged === u
    ? `<a class="btn ${cls}" href="#/calendario">${icon(USER_STYLE[u].icon)}${T.openMine}</a>`
    : `<a class="btn ${cls}" href="#/entra/${u}">${icon(USER_STYLE[u].icon)}${USER_STYLE[u].name}</a>`;
  app.innerHTML = `
    <div class="topbar"><span class="spacer"></span>${soundButton()}</div>
    <h1 class="h-title">${T.siteTitle}</h1>
    <p class="h-sub">${T.subtitle}</p>
    <div class="hero-art">${sceneTree()}</div>
    <p class="lead">${T.intro}</p>
    <h2 class="h2">${T.rulesTitle}</h2>
    <section class="rules">
      ${T.rules.map((r) => `<article class="rule">${icon(r.icon)}<div><h3>${r.title}</h3><p>${r.text}</p></div></article>`).join('')}
    </section>
    <h2 class="h2">${T.chooseTitle}</h2>
    <p class="footer-note" style="margin-top:0">${T.chooseHint}</p>
    <p class="footer-note"><a href="#/admin">${T.adminLink}</a> · <span>versione ${esc(document.querySelector('meta[name="app-version"]')?.content || 'dev')}</span></p>
    <div class="actions two" aria-label="${T.chooseTitle}">
      ${userBtn('ludovica', 'lud')}
      ${userBtn('rebecca', 'reb')}
    </div>`;
  bindSound(app);
}

function renderLogin(user) {
  const s = USER_STYLE[user];
  if (!s) return go('#/');
  if (me?.role === 'user' && me.user === user) return go('#/calendario');
  setAccent(user);
  app.innerHTML = `
    <div class="topbar"><a class="icon-btn" href="#/" aria-label="${T.back}">←</a><span class="spacer"></span>${soundButton()}</div>
    <div class="login-art">${icon(s.icon)}</div>
    <h1 class="h-title" style="color:var(--accent)">${esc(T.loginTitle(s.name))}</h1>
    <p class="lead">${T.loginText}</p>
    <form class="card" style="margin-top:18px" novalidate>
      <div class="field">
        <label for="pw">${T.passwordLabel}</label>
        <input id="pw" name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required>
      </div>
      <p class="msg err" aria-live="polite"></p>
      <button class="btn" type="submit" style="width:100%;margin-top:6px">${T.loginButton}</button>
    </form>`;
  bindSound(app);
  const form = app.querySelector('form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    btn.disabled = true;
    const r = await api('/api/login', { user, password: form.password.value });
    btn.disabled = false;
    if (r.ok) {
      me = { role: 'user', user, name: s.name };
      setPreview(null);
      sound.good();
      go('#/calendario');
    } else {
      const msg = form.querySelector('.msg');
      msg.textContent = r.status === 429 ? T.loginTooMany : r.status === 0 ? T.networkError : T.loginWrong;
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
      sound.bad();
    }
  });
}

const DOOR_COLORS = [
  ['#e63946', '#ffd166', 0], ['#2a9d8f', '#ffd166', 1], ['#ffd166', '#e63946', 0], ['#4361ee', '#fff', 1],
  ['#d62839', '#fff', 1], ['#1d6f66', '#ef476f', 0], ['#ef476f', '#fff', 0], ['#264653', '#ffd166', 1],
];
function doorStyle(day) {
  const [c1, c2, dots] = DOOR_COLORS[(day * 5) % DOOR_COLORS.length];
  return `--c1:${c1};--c2:${c2};--dots:${dots}`;
}
const BOW = `<svg class="bow" viewBox="0 0 40 20" aria-hidden="true"><path d="M20 14C14 2 2 2 4 10s12 6 16 4zm0 0c6-12 18-12 16-4s-12 6-16 4z" fill="var(--c2)" stroke="rgba(0,0,0,.25)"/><circle cx="20" cy="13" r="3.5" fill="var(--c2)" stroke="rgba(0,0,0,.25)"/></svg>`;
const LOCK = `<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" fill="#cfd6ea"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#cfd6ea" stroke-width="2.5" fill="none"/></svg>`;

function doorHtml(d) {
  const cls = d.state === 'missed' && !d.open ? 'missed-closed' : d.state;
  const label = T.doorLabel(d.day, cls === 'missed-closed' ? 'missedClosed' : d.state);
  let inner;
  if (d.state === 'solved') {
    inner = `<span class="open">${icon(doorIcon(d.day))}</span><span class="num">${d.day}</span><span class="check">✓</span>`;
  } else {
    inner = `<span class="box"></span><span class="lid"></span>${BOW}<span class="num">${d.day}</span>`;
    if (d.state === 'today') inner += `<span class="tag">${T.stateToday}</span>`;
    if (d.state === 'missed' && d.open) inner += `<span class="tag">${T.stateMissed}</span>`;
    if (d.state === 'locked') inner += LOCK;
  }
  return `<button class="door ${cls}" style="${doorStyle(d.day)}" data-day="${d.day}" aria-label="${esc(label)}">${inner}</button>`;
}

async function renderCalendar() {
  const user = currentUser();
  if (!user) return go(me?.role === 'admin' ? '#/admin' : '#/');
  setAccent(user);
  const r = await api('/api/calendar');
  if (r.status === 401) { me = null; return go('#/'); }
  if (!r.ok) { app.innerHTML = `<p class="loading">${T.networkError}</p>`; return; }
  const cal = r.data;
  const solved = cal.days.filter((d) => d.state === 'solved');
  const todayDoor = cal.days.find((d) => d.state === 'today');
  let status;
  if (cal.today === 0) status = T.beforeStart;
  else if (cal.today > cal.days.length) status = T.afterEnd;
  else status = T.todayIs(formatDate(cal.date));

  app.innerHTML = `
    ${testBanner()}
    <div class="topbar">
      <a class="icon-btn" href="#/" aria-label="Home">${icon('house')}</a>
      <span class="spacer"></span>${soundButton()}
      ${me.role === 'user' ? `<button class="icon-btn" data-logout>${T.logout}</button>` : ''}
    </div>
    <header class="cal-head">
      ${cal.photo ? `<div class="avatar"><img src="${withPreview('/api/photo')}" alt="${esc(cal.name)}" width="120" height="120"><svg class="santa-hat" viewBox="0 0 64 48" aria-hidden="true"><path d="M8 40C14 18 30 4 50 8c-8 6-8 18-6 30z" fill="#e63946"/><rect x="4" y="36" width="46" height="11" rx="5.5" fill="#fff"/><circle cx="52" cy="9" r="7" fill="#fff"/></svg></div>` : ''}
      <h1 class="h-title">${esc(T.calendarTitle(cal.name))}</h1>
      <p class="today-line">${esc(status)}</p>
      <p class="progress-line">${T.progress(solved.length, cal.days.length)}</p>
      <div class="progress-bar" aria-hidden="true"><span style="width:${(solved.length / cal.days.length) * 100}%"></span></div>
    </header>
    <section class="grid" aria-label="Porte">${cal.days.map(doorHtml).join('')}</section>
    <section class="words">
      <h2 class="h2">${T.myWords}</h2>
      ${solved.length ? `<ul>${solved.map((d) => `<li><span class="d">${d.day}</span><span class="w">${esc(d.word)}</span>${icon(doorIcon(d.day))}</li>`).join('')}</ul>`
        : `<p class="muted" style="text-align:center">${T.myWordsEmpty}</p>`}
    </section>
    <div class="actions">
      ${todayDoor ? `<a class="btn red" href="#/porta/${todayDoor.day}">${icon('gift')}${T.openToday}</a>`
        : (cal.days.find((d) => d.day === cal.today && d.state === 'solved') ? `<div class="btn ghost" aria-disabled="true">${icon('star')}${T.todayDone}</div>` : '')}
    </div>`;
  bindSound(app);
  bindBanner();
  app.querySelector('[data-logout]')?.addEventListener('click', async () => {
    await api('/api/logout', {});
    me = null;
    go('#/');
  });
  app.querySelector('.grid').addEventListener('click', (e) => {
    const btn = e.target.closest('.door');
    if (!btn) return;
    const d = cal.days.find((x) => x.day === Number(btn.dataset.day));
    if (d.open) { sound.tap(); go(`#/porta/${d.day}`); } else {
      sound.bad();
      toast(d.state === 'locked' ? T.lockedToast(d.day) : T.missedClosedToast);
      btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
    }
  });
}

async function renderDay(n) {
  const user = currentUser();
  if (!user) return go('#/');
  setAccent(user);
  const r = await api(`/api/day/${n}`);
  if (r.status === 401) { me = null; return go('#/'); }
  if (r.status === 403) { toast(T.locked); return go('#/calendario'); }
  if (!r.ok) { app.innerHTML = `<p class="loading">${T.networkError}</p>`; return; }
  const d = r.data;
  const kind = d.type === 'riddle' ? T.riddle : (T.games[d.game]?.name || T.minigame);
  app.innerHTML = `
    ${testBanner()}
    <div class="topbar">
      <a class="icon-btn" href="#/calendario" aria-label="${T.backToCalendar}">← ${icon(doorIcon(n))}</a>
      <span class="spacer"></span>${soundButton()}
    </div>
    <header class="day-head">
      <span class="kicker">${esc(T.dayTitle(n))} · ${esc(kind)}</span>
      <h1 class="h-title">${esc(d.title)}</h1>
    </header>
    <div class="day-body game-wrap"></div>`;
  bindSound(app);
  bindBanner();
  const body = app.querySelector('.day-body');

  if (d.word) { // already solved: show the word again
    body.innerHTML = `
      <div class="paper solved-box" style="margin-top:12px">
        <p>${T.alreadySolved}</p><p class="muted" style="color:#6b7290">${T.wordOfDay}</p>
        <p class="word-big">${esc(d.word)}</p>
      </div>
      <div class="actions"><a class="btn" href="#/calendario">${T.backToCalendar}</a></div>`;
    return;
  }
  if (d.type === 'riddle') renderRiddle(body, d, n);
  else cleanup = runGame(body, d, { user, onWin: (word) => reveal(n, word) });
}

function renderRiddle(body, d, n) {
  const hintsHtml = (dd) => dd.hints.map((h, i) => `<div class="hint">${icon('star')}<div><b>${T.hintTitle(i + 1)}</b>${esc(h)}</div></div>`).join('');
  body.innerHTML = `
    <form class="paper" style="margin-top:44px" novalidate>
      <div class="riddle-icon">${icon(doorIcon(n))}</div>
      <p class="question">${esc(d.question)}</p>
      <div class="hints">${hintsHtml(d)}</div>
      <div class="field">
        <label for="ans">${T.answerLabel}</label>
        <input id="ans" name="answer" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="${T.answerPlaceholder}">
      </div>
      <p class="msg err" aria-live="polite"></p>
      <p class="hint-note"></p>
    </form>
    <div class="actions"><button class="btn red" data-submit>${icon('bell')}${T.answerButton}</button></div>`;
  const form = body.querySelector('form');
  const btn = body.querySelector('[data-submit]');
  const note = body.querySelector('.hint-note');
  const thresholds = [1, 3];
  const updateNote = (dd) => {
    const next = thresholds[dd.hints.length];
    if (dd.hints.length >= dd.hintsTotal) note.textContent = dd.attempts > 5 ? T.noMoreHints : '';
    else if (dd.attempts > 0) note.textContent = T.nextHintAfter(next - dd.attempts);
    else note.textContent = '';
  };
  updateNote(d);
  let wrongIdx = 0;
  const submit = async (e) => {
    e?.preventDefault();
    const answer = form.answer.value.trim();
    if (!answer) { form.answer.focus(); return; }
    btn.disabled = true;
    const r = await api(`/api/day/${n}/answer`, { answer });
    btn.disabled = false;
    const msg = form.querySelector('.msg');
    if (!r.ok) { msg.textContent = T.networkError; return; }
    if (r.data.correct) { form.answer.blur(); reveal(n, r.data.word); return; }
    sound.bad();
    msg.textContent = T.wrong[wrongIdx++ % T.wrong.length];
    form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    const before = form.querySelectorAll('.hint').length;
    form.querySelector('.hints').innerHTML = hintsHtml(r.data);
    if (r.data.hints.length > before) toast(`${T.hintTitle(r.data.hints.length)}!`);
    updateNote(r.data);
    form.answer.select();
  };
  form.addEventListener('submit', submit);
  btn.addEventListener('click', submit);
}

// ---------- router ----------
async function route() {
  if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
  document.body.classList.remove('playing');
  document.querySelectorAll('.overlay').forEach((o) => o.remove());
  document.getElementById('toast').classList.remove('show');
  const hash = location.hash.replace(/^#/, '') || '/';
  const parts = hash.split('/').filter(Boolean);
  window.scrollTo(0, 0);
  if (parts[0] === 'entra') return renderLogin(parts[1]);
  if (parts[0] === 'calendario') return renderCalendar();
  if (parts[0] === 'porta') return renderDay(Number(parts[1]));
  if (parts[0] === 'admin') return renderAdmin(app, { me, setMe: (m) => { me = m; }, go, toast, esc });
  return renderHome();
}

async function start() {
  makeSnow();
  const r = await api('/api/me');
  me = r.ok && r.data.role ? r.data : null;
  window.addEventListener('hashchange', route);
  route();
}
start();

export { ICONS };
