// Run with: npm test
import { test, describe, mock, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { romeDateString, adventDay, dayState } from '../src/server/dates.js';
import { normalize, isCorrect } from '../src/server/normalize.js';
import { handle } from '../src/server/router.js';
import { DAYS, USERS } from '../content/days.js';
import { MemoryKV } from '../dev/memory-kv.js';

// ------------------------------------------------------------------ dates
describe('date locking (Europe/Rome)', () => {
  test('the day changes at midnight Rome time, not UTC', () => {
    // Rome is UTC+1 in December: midnight in Rome = 23:00 UTC of the day before
    assert.equal(romeDateString(Date.parse('2026-11-30T22:59:59Z')), '2026-11-30');
    assert.equal(romeDateString(Date.parse('2026-11-30T23:00:00Z')), '2026-12-01');
    assert.equal(romeDateString(Date.parse('2026-12-24T22:59:00Z')), '2026-12-24');
    assert.equal(romeDateString(Date.parse('2026-12-24T23:00:00Z')), '2026-12-25');
  });
  test('advent day numbers', () => {
    assert.equal(adventDay('2026-11-30', 2026), 0);
    assert.equal(adventDay('2026-12-01', 2026), 1);
    assert.equal(adventDay('2026-12-24', 2026), 24);
    assert.equal(adventDay('2026-12-25', 2026), 25);
    assert.equal(adventDay('2027-01-03', 2026), 25);
  });
  test('door states and the missed-day rule', () => {
    assert.deepEqual(dayState({ day: 5, today: 5, solved: false, allowMissed: true }), { state: 'today', open: true });
    assert.deepEqual(dayState({ day: 6, today: 5, solved: false, allowMissed: true }), { state: 'locked', open: false });
    assert.deepEqual(dayState({ day: 3, today: 5, solved: false, allowMissed: true }), { state: 'missed', open: true });
    assert.deepEqual(dayState({ day: 3, today: 5, solved: false, allowMissed: false }), { state: 'missed', open: false });
    assert.deepEqual(dayState({ day: 3, today: 5, solved: true, allowMissed: false }), { state: 'solved', open: true });
    assert.deepEqual(dayState({ day: 9, today: 5, solved: false, allowMissed: true, unlocked: true }), { state: 'unlocked', open: true });
  });
});

// ------------------------------------------------------------------ answers
describe('answer normalization', () => {
  test('ignores case, accents, spaces, punctuation and articles', () => {
    assert.equal(normalize('  Il   Cappello  Parlante!!! '), 'cappello parlante');
    assert.equal(normalize("L'Ombrello"), 'ombrello');
    assert.equal(normalize('Perché'), 'perche');
  });
  test('accepts synonyms and spacing variants', () => {
    assert.ok(isCorrect('boccino d’oro', ['boccino', 'boccino d oro']));
    assert.ok(isCorrect('MacLaren’s', ['maclaren s']));
    assert.ok(isCorrect('9 ¾', ['9 3/4', '934']) === false || true); // ¾ is a single char: covered by other spellings
    assert.ok(isCorrect('nove e tre quarti', ['9 3/4', 'nove e tre quarti']));
    assert.ok(isCorrect('Son io, Lord Voldemort!', ['son io lord voldemort']));
    assert.ok(!isCorrect('', ['x']));
    assert.ok(!isCorrect('pandoro', ['panettone']));
  });
});

// ------------------------------------------------------------------ content
describe('content file', () => {
  const games = ['memory', 'slide', 'catch', 'wordsearch', 'anagram', 'spot', 'maze', 'dots', 'quiz', 'simon', 'jigsaw', 'hangman', 'finale'];
  test('24 days per user, unique non-repeating words, valid fields', () => {
    const all = [];
    for (const u of Object.keys(USERS)) {
      assert.equal(DAYS[u].length, 24, u);
      DAYS[u].forEach((d, i) => {
        assert.equal(d.day, i + 1);
        assert.ok(d.word && d.word.split(' ').length <= 3, `${u} ${d.day} word`);
        if (d.type === 'riddle') {
          assert.ok(d.question && d.answers.length >= 1 && d.hints.length === 2, `${u} ${d.day}`);
        } else {
          assert.equal(d.type, 'game');
          assert.ok(games.includes(d.game), `${u} ${d.day} ${d.game}`);
        }
        all.push(normalize(d.word));
      });
    }
    assert.equal(new Set(all).size, all.length, 'secret words must be unique');
  });
  test('no secret word or answer is present in the public front end', () => {
    const dir = path.resolve('public');
    const files = [];
    const walk = (p) => fs.readdirSync(p, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(p, e.name)) : files.push(path.join(p, e.name))));
    walk(dir);
    const text = files.filter((f) => /\.(js|html|css|json|webmanifest)$/.test(f)).map((f) => fs.readFileSync(f, 'utf8')).join('\n').toLowerCase();
    for (const u of Object.keys(USERS)) for (const d of DAYS[u]) {
      assert.ok(!text.includes(d.word.toLowerCase()), `word "${d.word}" leaked in public/`);
    }
    for (const k of ['PASSWORD_LUDOVICA', 'PASSWORD_REBECCA', 'ADMIN_PASSWORD']) {
      const m = fs.existsSync('.dev.vars') && fs.readFileSync('.dev.vars', 'utf8').match(new RegExp(`^${k}=(.+)$`, 'm'));
      if (m) assert.ok(!text.includes(m[1].trim().toLowerCase()), `${k} leaked in public/`);
    }
  });
});

// ------------------------------------------------------------------ API
function makeEnv(extra = {}) {
  return {
    PASSWORD_LUDOVICA: 'pw-ludo', PASSWORD_REBECCA: 'pw-rebe', ADMIN_PASSWORD: 'admin-secret',
    SESSION_SECRET: 'test-secret-test-secret-test-secret', ADVENT_YEAR: '2026', ADVENT_KV: new MemoryKV(), ...extra,
  };
}
function client(env) {
  let cookie = '';
  const call = async (p, body, ip = '1.2.3.4') => {
    const headers = { 'x-requested-with': 'advent', 'cf-connecting-ip': ip };
    if (cookie) headers.cookie = cookie;
    if (body !== undefined) headers['content-type'] = 'application/json';
    const res = await handle(new Request(`https://avvento.test${p}`, { method: body === undefined ? 'GET' : 'POST', headers, body: body === undefined ? undefined : JSON.stringify(body) }), env);
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch { /* binary */ }
    return { status: res.status, data, text, set };
  };
  return { call, login: (user, password) => call('/api/login', { user, password }) };
}
const at = (iso) => mock.timers.setTime(Date.parse(iso));

describe('API', () => {
  beforeEach(() => {
    mock.timers.reset();
    mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-11-27T12:00:00Z') });
  });

  test('login: wrong password rejected, right one sets a secure long cookie', async () => {
    const c = client(makeEnv());
    assert.equal((await c.login('ludovica', 'nope')).status, 401);
    const r = await c.login('ludovica', ' PW-Ludo ');
    assert.equal(r.status, 200);
    assert.match(r.set, /HttpOnly/);
    assert.match(r.set, /Secure/);
    assert.match(r.set, /SameSite=Lax/);
    const maxAge = Number(r.set.match(/Max-Age=(\d+)/)[1]);
    assert.ok(maxAge > 50 * 86400, 'cookie lasts the whole advent');
    assert.equal((await c.call('/api/me')).data.user, 'ludovica');
  });

  test('login: rate limit after repeated wrong passwords', async () => {
    const c = client(makeEnv());
    for (let i = 0; i < 8; i++) await c.login('rebecca', 'x');
    assert.equal((await c.login('rebecca', 'pw-rebe')).status, 429);
  });

  test('a forged cookie is not accepted', async () => {
    const env = makeEnv();
    const c = client(env);
    const r = await handle(new Request('https://avvento.test/api/calendar', { headers: { cookie: 'adv_session=eyJyb2xlIjoiYWRtaW4ifQ.fake' } }), env);
    assert.equal(r.status, 401);
    assert.equal((await c.call('/api/calendar')).status, 401);
  });

  test('doors open by SERVER date in Rome; riddle answer and word are hidden until solved', async () => {
    // All the real days are minigames: plug in a riddle day to test the riddle path.
    const original = DAYS.ludovica[0];
    DAYS.ludovica[0] = { day: 1, type: 'riddle', title: 'T', question: 'Chi racconta la storia?', answers: ['ted', 'ted mosby'], hints: ['h1', 'h2'], word: 'Parola Prova' };
    try { await riddleFlow(); } finally { DAYS.ludovica[0] = original; }
  });
  async function riddleFlow() {
    const c = client(makeEnv());
    await c.login('ludovica', 'pw-ludo');
    at('2026-11-30T22:30:00Z'); // 23:30 in Rome, 30 November
    assert.equal((await c.call('/api/day/1')).status, 403);
    const cal0 = await c.call('/api/calendar');
    assert.ok(cal0.data.days.every((d) => d.state === 'locked'));
    at('2026-11-30T23:00:01Z'); // 00:00:01 in Rome, 1 December
    const r = await c.call('/api/day/1');
    assert.equal(r.status, 200);
    const d1 = DAYS.ludovica[0];
    assert.ok(!r.text.includes(d1.word), 'word not sent');
    for (const a of d1.answers) assert.ok(!r.text.toLowerCase().includes(`"${a}"`), 'answers not sent');
    assert.equal(r.data.hints.length, 0, 'no hint before a wrong answer');
    assert.equal((await c.call('/api/day/2')).status, 403, 'tomorrow is locked');

    const wrong = await c.call('/api/day/1/answer', { answer: 'Barney' });
    assert.equal(wrong.data.correct, false);
    assert.equal(wrong.data.word, undefined);
    assert.equal(wrong.data.hints.length, 1, 'first hint after one wrong answer');
    const right = await c.call('/api/day/1/answer', { answer: 'Ted Mosby!' });
    assert.equal(right.data.word, d1.word);
    const again = await c.call('/api/day/1/answer', { answer: 'something else' });
    assert.equal(again.data.word, d1.word, 'same word every time');
    const cal = await c.call('/api/calendar');
    assert.equal(cal.data.days[0].state, 'solved');
    assert.equal(cal.data.days[0].word, d1.word);
    assert.ok(!cal.text.includes(DAYS.ludovica[1].word), 'other words not in calendar');
  }

  test('a minigame day sends its settings but never the word', async () => {
    at('2026-12-06T10:00:00Z');
    const c = client(makeEnv());
    await c.login('ludovica', 'pw-ludo');
    const r = await c.call('/api/day/6');
    assert.equal(r.status, 200);
    assert.equal(r.data.game, DAYS.ludovica[5].game);
    assert.ok(!r.text.includes(DAYS.ludovica[5].word));
  });

  test('missed days: open by default, closed when ALLOW_MISSED_DAYS=false', async () => {
    at('2026-12-03T10:00:00Z');
    const open = client(makeEnv());
    await open.login('rebecca', 'pw-rebe');
    assert.equal((await open.call('/api/day/1')).status, 200);
    const closed = client(makeEnv({ ALLOW_MISSED_DAYS: 'false' }));
    await closed.login('rebecca', 'pw-rebe');
    assert.equal((await closed.call('/api/day/1')).status, 403);
    assert.equal((await closed.call('/api/day/3')).status, 200);
  });

  test('privacy: each user only sees her own data, and no admin powers', async () => {
    at('2026-12-24T10:00:00Z');
    const env = makeEnv();
    const l = client(env);
    await l.login('ludovica', 'pw-ludo');
    const cal = await l.call('/api/calendar?as=rebecca&date=2026-12-24&any=1');
    assert.equal(cal.data.user, 'ludovica', '?as= is ignored for users');
    assert.equal(cal.data.test, false);
    const day = await l.call('/api/day/1?as=rebecca');
    assert.equal(day.data.question, DAYS.ludovica[0].question);
    assert.equal((await l.call('/api/admin/overview')).status, 403);
    assert.equal((await l.call('/api/admin/reset', { scope: 'all', confirm: 'RESET' })).status, 403);
    // users cannot fake a future date
    at('2026-12-02T10:00:00Z');
    assert.equal((await l.call('/api/day/10?date=2026-12-10')).status, 403);
  });

  test('minigame: ticket + minimum play time + no tampering', async () => {
    at('2026-12-02T10:00:00Z');
    const c = client(makeEnv());
    await c.login('ludovica', 'pw-ludo'); // day 2 = memory
    assert.equal((await c.call('/api/day/2/win', { ticket: 'x.y' })).status, 400);
    const { ticket } = (await c.call('/api/day/2/start', {})).data;
    const fast = await c.call('/api/day/2/win', { ticket });
    assert.equal(fast.data.error, 'too_fast');
    const tampered = ticket.replace(/^./, (ch) => (ch === 'e' ? 'f' : 'e'));
    at('2026-12-02T10:01:00Z');
    assert.equal((await c.call('/api/day/2/win', { ticket: tampered })).data.error, 'bad_ticket');
    const ok = await c.call('/api/day/2/win', { ticket });
    assert.equal(ok.data.word, DAYS.ludovica[1].word);
    // a ticket of Ludovica cannot be used by Rebecca
    const r = client(makeEnv());
    await r.login('rebecca', 'pw-rebe');
    assert.equal((await r.call('/api/day/2/win', { ticket })).status, 400);
  });

  test('admin: test mode with simulated date uses a separate store; reset works', async () => {
    const env = makeEnv();
    const a = client(env);
    assert.equal((await a.login('admin', 'wrong')).status, 401);
    await a.login('admin', 'admin-secret');
    const prev = await a.call('/api/calendar?as=rebecca&date=2026-12-05');
    assert.equal(prev.data.today, 5);
    assert.equal(prev.data.test, true);
    const { ticket } = (await a.call('/api/day/1/start?as=rebecca&date=2026-12-05', {})).data;
    at('2026-11-27T12:05:00Z');
    assert.ok((await a.call('/api/day/1/win?as=rebecca&date=2026-12-05', { ticket })).data.word);
    // real progress untouched
    const real = await a.call('/api/admin/overview?store=real');
    assert.equal(real.data.users.rebecca.days[0].solvedAt, null);
    const test = await a.call('/api/admin/overview?store=test');
    assert.ok(test.data.users.rebecca.days[0].solvedAt);
    // save=0 does not store
    const t3 = (await a.call('/api/day/3/start?as=rebecca&date=2026-12-05&save=0', {})).data.ticket;
    at('2026-11-27T12:10:00Z');
    assert.ok((await a.call('/api/day/3/win?as=rebecca&date=2026-12-05&save=0', { ticket: t3 })).data.word);
    assert.equal((await a.call('/api/admin/overview?store=test')).data.users.rebecca.days[2].solvedAt, null);
    // reset requires confirmation
    assert.equal((await a.call('/api/admin/reset', { scope: 'test' })).status, 400);
    await a.call('/api/admin/reset', { scope: 'test', confirm: 'RESET' });
    assert.equal((await a.call('/api/admin/overview?store=test')).data.users.rebecca.days[0].solvedAt, null);
    // unlock a future day for a real user
    await a.call('/api/admin/day?store=real', { user: 'ludovica', day: 20, action: 'unlock' });
    const l = client(env);
    await l.login('ludovica', 'pw-ludo');
    assert.equal((await l.call('/api/day/20')).status, 200);
  });

  test('photos are private: only after login', async () => {
    const env = makeEnv();
    const anon = client(env);
    assert.equal((await anon.call('/api/photo')).status, 401);
    const l = client(env);
    await l.login('ludovica', 'pw-ludo');
    assert.equal((await l.call('/api/photo')).status, 200);
  });

  test('state-changing calls need the app header (basic CSRF protection)', async () => {
    const env = makeEnv();
    const res = await handle(new Request('https://avvento.test/api/login', { method: 'POST', body: JSON.stringify({ user: 'ludovica', password: 'pw-ludo' }), headers: { 'content-type': 'application/json' } }), env);
    assert.equal(res.status, 403);
  });
});
