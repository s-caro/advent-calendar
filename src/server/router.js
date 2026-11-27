// The whole API in one place. Used by Cloudflare Pages Functions
// (functions/api/[[path]].js) and by the local dev server (dev/server.js).

import { USERS, DAYS } from '../../content/days.js';
import { getConfig, HINT_THRESHOLDS, MIN_SECONDS } from './config.js';
import { romeDateString, isDateString, adventDay, dayState } from './dates.js';
import { isCorrect } from './normalize.js';
import { signPayload, verifyPayload, safeEqual, randomId } from './crypto.js';
import { PHOTOS } from './photos.js';
import { getProgress, saveProgress, deleteProgress, emptyProgress } from './store.js';

const COOKIE = 'adv_session';
const USER_IDS = Object.keys(USERS);

// ---------- small helpers ----------

let previewMode = false; // only true inside the offline preview file (never on the real site)

function json(data, status = 200, headers = {}) {
  // Browsers hide Set-Cookie from scripts; the offline preview needs a copy.
  if (previewMode && headers['set-cookie']) headers = { ...headers, 'x-preview-set-cookie': headers['set-cookie'] };
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}
const err = (status, code) => json({ error: code }, status);

function getCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

function sessionCookie(request, value, maxAge) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

/** The content of one user's day, or undefined. */
function dayContent(user, day) {
  return (DAYS[user] || []).find((d) => d.day === day);
}

/**
 * What the browser is allowed to see of a day. NEVER includes the word,
 * the answers or hints that are not unlocked yet.
 */
export function publicDay(d, { attempts = 0, solvedWord = null } = {}) {
  const out = { day: d.day, type: d.type, title: d.title };
  if (d.type === 'riddle') {
    out.question = d.question;
    out.hints = (d.hints || []).filter((_, i) => attempts >= HINT_THRESHOLDS[i]);
    out.hintsTotal = (d.hints || []).length;
    out.attempts = attempts;
  } else {
    out.game = d.game;
    out.params = d.params || {};
    out.easy = d.easy || {};
  }
  if (solvedWord) out.word = solvedWord;
  return out;
}

// ---------- session / context ----------

/**
 * Builds the request context: who is calling, which progress store to use,
 * and which date counts as "today".
 *   - a user session always uses the REAL store and the REAL server date;
 *   - an admin session may preview a user (?as=) with a simulated date (?date=),
 *     using the separate TEST store. Users can never do this.
 */
async function context(request, env, cfg, url) {
  const token = getCookie(request, COOKIE);
  const session = token && cfg.secret ? await verifyPayload(cfg.secret, token) : null;
  if (!session || session.exp < Date.now()) return { role: null };

  const realToday = romeDateString(Date.now());
  if (session.role === 'user' && USER_IDS.includes(session.user)) {
    return { role: 'user', user: session.user, test: false, save: true, dateStr: realToday, anyDay: false };
  }
  if (session.role === 'admin') {
    const as = url.searchParams.get('as');
    const date = url.searchParams.get('date');
    return {
      role: 'admin',
      user: USER_IDS.includes(as) ? as : null,
      test: true,
      save: url.searchParams.get('save') !== '0',
      dateStr: isDateString(date) ? date : realToday,
      anyDay: url.searchParams.get('any') === '1',
    };
  }
  return { role: null };
}

function calendarFor(ctx, cfg, progress) {
  const today = adventDay(ctx.dateStr, cfg.year, cfg.numDays);
  const days = DAYS[ctx.user].map((d) => {
    const solved = progress.solved[d.day];
    const st = dayState({
      day: d.day, today, solved: !!solved, allowMissed: cfg.allowMissed,
      unlocked: ctx.anyDay || progress.unlocked.includes(d.day),
    });
    return {
      day: d.day,
      type: d.type,
      ...st,
      ...(solved ? { word: solved.word, solvedAt: solved.at } : {}),
    };
  });
  return { today, date: ctx.dateStr, days };
}

/** Loads the day if (and only if) it is open for this context. */
async function openDay(ctx, cfg, kv, day) {
  const d = dayContent(ctx.user, day);
  if (!d) return { error: err(404, 'not_found') };
  const progress = await getProgress(kv, ctx.user, ctx.test);
  const cal = calendarFor(ctx, cfg, progress);
  const entry = cal.days.find((x) => x.day === day);
  if (!entry.open) return { error: err(403, 'locked') };
  return { d, progress, entry };
}

async function markSolved(ctx, kv, progress, d) {
  if (!progress.solved[d.day]) {
    progress.solved[d.day] = { word: d.word, at: new Date().toISOString(), attempts: progress.attempts[d.day] || 0 };
    if (ctx.save) await saveProgress(kv, ctx.user, ctx.test, progress);
  }
  return progress.solved[d.day].word;
}

// ---------- rate limit for logins ----------

function clientIp(request) {
  return request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'local';
}

async function tooManyFails(kv, cfg, ip) {
  return Number((await kv.get(`rl:${ip}`)) || 0) >= cfg.loginMaxFails;
}
async function addFail(kv, cfg, ip) {
  const n = Number((await kv.get(`rl:${ip}`)) || 0) + 1;
  await kv.put(`rl:${ip}`, String(n), { expirationTtl: cfg.loginWindowSec });
}

// ---------- main handler ----------

export async function handle(request, env) {
  const cfg = getConfig(env);
  previewMode = env.OFFLINE_PREVIEW === true;
  const kv = cfg.kv;
  if (!kv || !cfg.secret) return err(500, 'server_not_configured');

  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, '').replace(/\/+$/, '') || '/';
  const method = request.method;

  // Basic CSRF protection: state-changing calls must come from our own page.
  if (method !== 'GET' && request.headers.get('x-requested-with') !== 'advent') {
    return err(403, 'bad_request');
  }

  // ---- login / logout ----
  if (path === '/login' && method === 'POST') {
    const ip = clientIp(request);
    if (await tooManyFails(kv, cfg, ip)) return err(429, 'too_many_attempts');
    const { user, password } = await readBody(request);
    const role = user === 'admin' ? 'admin' : 'user';
    if (role === 'user' && !USER_IDS.includes(user)) return err(400, 'unknown_user');
    const expected = cfg.passwords[user];
    // Passwords are case-insensitive and trimmed (typing on a phone keyboard
    // often adds a capital letter or a space). The admin password is exact.
    const clean = (s) => (role === 'admin' ? String(s ?? '') : String(s ?? '').trim().toLowerCase());
    const ok = !!expected && (await safeEqual(clean(password), clean(expected), cfg.secret));
    if (!ok) {
      await addFail(kv, cfg, ip);
      return err(401, 'wrong_password');
    }
    // The session lasts until the end of January after the advent.
    const exp = Date.UTC(cfg.year + 1, 0, 31);
    const maxAge = Math.max(3600, Math.floor((exp - Date.now()) / 1000));
    const token = await signPayload(cfg.secret, { role, user: role === 'admin' ? 'admin' : user, exp, n: randomId(6) });
    return json({ ok: true, role, user }, 200, { 'set-cookie': sessionCookie(request, token, maxAge) });
  }

  if (path === '/logout' && method === 'POST') {
    return json({ ok: true }, 200, { 'set-cookie': sessionCookie(request, '', 0) });
  }

  const ctx = await context(request, env, cfg, url);

  if (path === '/me' && method === 'GET') {
    if (!ctx.role) return json({ role: null });
    return json({ role: ctx.role, user: ctx.role === 'user' ? ctx.user : null, name: ctx.user ? USERS[ctx.user].name : null });
  }

  // ---- admin ----
  if (path.startsWith('/admin')) {
    if (ctx.role !== 'admin') return err(403, 'forbidden');
    return handleAdmin(path, method, request, cfg, kv);
  }

  // ---- user (or admin preview) ----
  if (!ctx.role) return err(401, 'not_logged_in');
  if (!ctx.user) return err(400, 'choose_user'); // admin without ?as=

  // The user's own photo (private: only after login, only her own).
  if (path === '/photo' && method === 'GET') {
    const b64 = PHOTOS[ctx.user];
    if (!b64) return err(404, 'no_photo');
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=86400' } });
  }

  if (path === '/calendar' && method === 'GET') {
    const progress = await getProgress(kv, ctx.user, ctx.test);
    return json({
      user: ctx.user, name: USERS[ctx.user].name, photo: !!PHOTOS[ctx.user], test: ctx.test, allowMissed: cfg.allowMissed,
      ...calendarFor(ctx, cfg, progress),
    });
  }

  const m = path.match(/^\/day\/(\d{1,2})(?:\/(answer|start|win))?$/);
  if (!m) return err(404, 'not_found');
  const day = Number(m[1]);
  const action = m[2] || 'view';

  const r = await openDay(ctx, cfg, kv, day);
  if (r.error) return r.error;
  const { d, progress } = r;
  const solved = progress.solved[day];

  if (action === 'view' && method === 'GET') {
    return json(publicDay(d, { attempts: progress.attempts[day] || 0, solvedWord: solved?.word }));
  }

  if (method !== 'POST') return err(405, 'method');

  if (action === 'answer') {
    if (d.type !== 'riddle') return err(400, 'not_a_riddle');
    if (solved) return json({ correct: true, word: solved.word });
    const { answer } = await readBody(request);
    if (isCorrect(answer, d.answers)) {
      return json({ correct: true, word: await markSolved(ctx, kv, progress, d) });
    }
    progress.attempts[day] = (progress.attempts[day] || 0) + 1;
    if (ctx.save) await saveProgress(kv, ctx.user, ctx.test, progress);
    return json({ correct: false, ...publicDay(d, { attempts: progress.attempts[day] }) });
  }

  if (action === 'start') {
    if (d.type !== 'game') return err(400, 'not_a_game');
    const ticket = await signPayload(cfg.secret, { u: ctx.user, d: day, t: Date.now(), x: ctx.test ? 1 : 0, n: randomId(6) });
    return json({ ticket });
  }

  if (action === 'win') {
    if (d.type !== 'game') return err(400, 'not_a_game');
    if (solved) return json({ ok: true, word: solved.word });
    const { ticket } = await readBody(request);
    const t = await verifyPayload(cfg.secret, ticket);
    if (!t || t.u !== ctx.user || t.d !== day || t.x !== (ctx.test ? 1 : 0)) return err(400, 'bad_ticket');
    const elapsed = (Date.now() - t.t) / 1000;
    const min = d.minSeconds ?? MIN_SECONDS[d.game] ?? 8;
    if (elapsed < min) return err(400, 'too_fast');
    if (elapsed > 6 * 3600) return err(400, 'ticket_expired');
    return json({ ok: true, word: await markSolved(ctx, kv, progress, d) });
  }

  return err(404, 'not_found');
}

// ---------- admin API ----------

async function handleAdmin(path, method, request, cfg, kv) {
  const url = new URL(request.url);
  const test = url.searchParams.get('store') === 'test';

  if (path === '/admin/overview' && method === 'GET') {
    const users = {};
    for (const u of USER_IDS) {
      const p = await getProgress(kv, u, test);
      users[u] = {
        name: USERS[u].name,
        days: DAYS[u].map((d) => ({
          day: d.day, type: d.type, game: d.game || null, title: d.title, word: d.word,
          answer: d.type === 'riddle' ? d.answers[0] : null,
          solvedAt: p.solved[d.day]?.at || null,
          attempts: p.attempts[d.day] || 0,
          unlocked: p.unlocked.includes(d.day),
        })),
      };
    }
    const now = Date.now();
    return json({
      store: test ? 'test' : 'real', serverDate: romeDateString(now), serverTime: new Date(now).toISOString(),
      year: cfg.year, allowMissed: cfg.allowMissed, users,
    });
  }

  if (path === '/admin/day' && method === 'POST') {
    const { user, day, action } = await readBody(request);
    if (!USER_IDS.includes(user) || !dayContent(user, day)) return err(400, 'bad_day');
    const p = await getProgress(kv, user, test);
    if (action === 'unlock') {
      if (!p.unlocked.includes(day)) p.unlocked.push(day);
    } else if (action === 'lock') {
      p.unlocked = p.unlocked.filter((x) => x !== day);
    } else if (action === 'reset') {
      delete p.solved[day];
      delete p.attempts[day];
      p.unlocked = p.unlocked.filter((x) => x !== day);
    } else if (action === 'solve') {
      const d = dayContent(user, day);
      p.solved[day] = { word: d.word, at: new Date().toISOString(), attempts: p.attempts[day] || 0, byAdmin: true };
    } else {
      return err(400, 'bad_action');
    }
    await saveProgress(kv, user, test, p);
    return json({ ok: true });
  }

  if (path === '/admin/reset' && method === 'POST') {
    const { scope, confirm } = await readBody(request);
    if (confirm !== 'RESET') return err(400, 'confirm_required');
    for (const u of USER_IDS) {
      if (scope === 'test' || scope === 'all') await deleteProgress(kv, u, true);
      if (scope === 'real' || scope === 'all') await deleteProgress(kv, u, false);
    }
    return json({ ok: true });
  }

  if (path === '/admin/export' && method === 'GET') {
    const data = { exportedAt: new Date().toISOString(), progress: {}, test: {} };
    for (const u of USER_IDS) {
      data.progress[u] = await getProgress(kv, u, false);
      data.test[u] = await getProgress(kv, u, true);
    }
    return json(data, 200, { 'content-disposition': 'attachment; filename="avvento-backup.json"' });
  }

  if (path === '/admin/import' && method === 'POST') {
    const body = await readBody(request);
    if (!body || typeof body.progress !== 'object') return err(400, 'bad_backup');
    for (const u of USER_IDS) {
      if (body.progress[u]) await saveProgress(kv, u, false, { ...emptyProgress(), ...body.progress[u] });
    }
    return json({ ok: true });
  }

  return err(404, 'not_found');
}
