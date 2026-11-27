// Plays some minigames automatically at iPhone size (touch) to check the full
// flow: rules -> play -> win -> server check -> secret word reveal.
// Usage: node scripts/play-test.mjs [chromium|webkit]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const BASE = process.env.BASE || 'http://localhost:8788';
const engine = process.argv[2] || 'chromium';
const browser = engine === 'webkit' ? await pw.webkit.launch() : await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: engine !== 'webkit' || true, hasTouch: true, deviceScaleFactor: 2 });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const post = (path, body) => page.evaluate(async ([p, b]) => (await fetch(p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'advent' }, body: JSON.stringify(b) })).json(), [path, body]);
let n = 0;
await page.goto(BASE + '/');
await post('/api/login', { user: 'admin', password: process.env.ADMIN_PASSWORD || 'cambiami-admin' });
await post('/api/admin/reset', { scope: 'test', confirm: 'RESET' });

async function openDay(user, day) {
  await page.evaluate(([u]) => sessionStorage.setItem('advent-preview', JSON.stringify({ user: u, date: '2026-12-24', save: true, any: true })), [user]);
  await page.goto(`${BASE}/?n=${++n}#/porta/${day}`);
  await page.waitForSelector('[data-start]');
  await page.tap('[data-start]');
  await page.waitForSelector('.game-area > *');
}
async function expectWin(label) {
  try {
    await page.waitForSelector('.reveal .word-big', { timeout: 25000 });
    console.log(`OK   ${label}: word = ${await page.textContent('.reveal .word-big')}`);
  } catch {
    console.log(`FAIL ${label}`);
    await page.screenshot({ path: `/tmp/fail-${label}.png` });
  }
}

// dots (tap in order)
await openDay('rebecca', 1);
for (let i = 0; i < 10; i++) await page.tap(`.dot[data-i="${i}"] circle`, { force: true });
await expectWin('dots');

// memory (read the hidden faces and tap the pairs)
await openDay('ludovica', 20);
const faces = await page.$$eval('.mem-card .mem-front', (els) => els.map((e) => e.innerHTML));
const seen = new Map();
faces.forEach((f, i) => { if (!seen.has(f)) seen.set(f, []); seen.get(f).push(i); });
for (const [a, b] of seen.values()) { await page.tap(`.mem-card[data-i="${a}"]`); await page.tap(`.mem-card[data-i="${b}"]`); await page.waitForTimeout(150); }
await expectWin('memory');

// anagram
await openDay('ludovica', 4);
for (const w of ['ROBIN', 'LILY', 'BARNEY']) {
  const used = new Set();
  for (const ch of w) {
    const letters = await page.$$eval('.ana-letter', (els) => els.map((e) => [e.textContent, e.disabled]));
    const idx = letters.findIndex(([c, dis], i) => c === ch && !dis && !used.has(i));
    used.add(idx);
    await page.tap(`.ana-letter[data-i="${idx}"]`);
  }
  await page.waitForTimeout(800);
}
await expectWin('anagram');

// quiz: answer by reading the data from the page module is not possible, so tap and accept retry
// wordsearch (drag with the mouse/pointer through each word)
await openDay('rebecca', 8);
const words = ['VICTORIA', 'CANADA', 'GIACCA', 'CORNO', 'OMBRELLO', 'BIRRA'];
const grid = await page.$$eval('.ws-cell', (els) => els.map((e) => e.textContent));
const size = Math.round(Math.sqrt(grid.length));
const at = (x, y) => (x >= 0 && y >= 0 && x < size && y < size ? grid[y * size + x] : '');
for (const w of words) {
  let hit = null;
  for (let y = 0; y < size && !hit; y++) for (let x = 0; x < size && !hit; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    if ([...w].every((c, i) => at(x + dx * i, y + dy * i) === c)) { hit = [x, y, x + dx * (w.length - 1), y + dy * (w.length - 1)]; break; }
  }
  const box = async (x, y) => (await page.$(`.ws-cell[data-x="${x}"][data-y="${y}"]`)).boundingBox();
  const a = await box(hit[0], hit[1]); const b = await box(hit[2], hit[3]);
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  await page.mouse.up();
}
await expectWin('wordsearch');

// maze: solve with breadth-first search over the rendered walls is complex, so use the arrow pad randomly? -> use keyboard BFS via page state is hidden; skip.
// slide: check that taps move tiles
await openDay('rebecca', 17);
const before = await page.$$eval('.puz-tile', (els) => els.map((e) => e.className).join());
const emptyPos = await page.$$eval('.puz-tile', (els) => els.findIndex((e) => e.classList.contains('empty')));
const nb = emptyPos % 3 > 0 ? emptyPos - 1 : emptyPos + 1;
await page.tap(`.puz-tile[data-pos="${nb}"]`);
const after = await page.$$eval('.puz-tile', (els) => els.map((e) => e.className).join());
console.log(before !== after ? 'OK   slide: tile moved' : 'FAIL slide: tile did not move');

// catch: drag the sled and catch gifts (follow the lowest gift)
await openDay('rebecca', 2);
const cv = await (await page.$('canvas.catch')).boundingBox();
const t0 = Date.now();
while (Date.now() - t0 < 4000) {
  await page.mouse.move(cv.x + cv.width * Math.random(), cv.y + cv.height - 40);
  await page.waitForTimeout(100);
}
console.log('OK   catch: ran 4s, info =', await page.textContent('.info'));

// maze swipe: check that a swipe moves the reindeer
await openDay('ludovica', 10);
const m0 = await page.getAttribute('.maze-me', 'transform');
for (const d of ['e', 's', 'e', 's']) await page.tap(`.maze-pad [data-d="${d}"]`);
const m1 = await page.getAttribute('.maze-me', 'transform');
console.log(m0 !== m1 ? 'OK   maze: reindeer moved' : 'FAIL maze: did not move');


// quiz (correct answers taken from the content file, as only a test can do)
const { DAYS } = await import('../content/days.js');
await openDay('ludovica', 19);
for (let k = 0; k < 7; k++) {
  if (await page.$('.reveal')) break;
  const qText = await page.textContent('.quiz-q').catch(() => null);
  if (!qText) break;
  const q = DAYS.ludovica[18].params.questions.find((x) => x.q === qText);
  await page.tap(`.quiz-opt[data-idx="${q.correct}"]`);
  await page.waitForTimeout(1100);
}
await expectWin('quiz');

// spot the differences (tap the 5 spots on the lower picture)
await openDay('rebecca', 11);
const sb = await (await page.$('.spot.bottom')).boundingBox();
for (const [x, y] of [[60, 60], [150, 60], [240, 96], [110, 155], [210, 157]]) {
  await page.touchscreen.tap(sb.x + (x / 300) * sb.width, sb.y + (y / 200) * sb.height);
  await page.waitForTimeout(150);
}
await expectWin('spot');

// jigsaw (read each tile's viewBox to know where it belongs, then swap)
await openDay('ludovica', 18);
for (let guard = 0; guard < 40; guard++) {
  const tiles = await page.$$eval('.puz-tile svg', (els) => els.map((e) => e.getAttribute('viewBox').split(' ').map(Number)));
  const nn = Math.round(Math.sqrt(tiles.length));
  const want = tiles.map(([x, y, s]) => Math.round(y / s) * nn + Math.round(x / s));
  const pos = want.findIndex((t, i) => t !== i);
  if (pos < 0) break;
  const j = want.indexOf(pos);
  await page.tap(`.puz-tile[data-pos="${pos}"]`);
  await page.tap(`.puz-tile[data-pos="${j}"]`);
}
await expectWin('jigsaw');

// hangman (type the letters of each word on the on-screen keyboard)
await openDay('ludovica', 6);
for (const w of ['MACLARENS', 'LEGGENDARIO']) {
  for (const ch of new Set(w)) await page.tap(`.hm-key[data-k="${ch}"]`);
  await page.waitForTimeout(1100);
}
await expectWin('hangman');

// music button: turns on without errors
await page.goto(BASE + '/?n=music#/');
await page.waitForSelector('[data-music]');
await page.tap('[data-music]');
await page.waitForTimeout(1500);
console.log((await page.getAttribute('[data-music]', 'aria-pressed')) === 'true' ? 'OK   music: on' : 'FAIL music');
await page.tap('[data-music]');

console.log(errors.length ? `PAGE ERRORS: ${errors.join(' | ')}` : 'no page errors');
await browser.close();
