// Takes iPhone-size screenshots (390 x 844) of the main pages.
// Usage: node scripts/screens.mjs [outdir]   (the dev server must be running)
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }

const BASE = process.env.BASE || 'http://localhost:8788';
const OUT = process.argv[2] || 'screenshots';
const ADMIN = process.env.ADMIN_PASSWORD || 'cambiami-admin';
const only = process.argv[3] ? process.argv[3].split(',') : null;

const browser = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
});
const page = await context.newPage();
page.on('pageerror', (e) => console.error('PAGE ERROR', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });

const post = (path, body) => page.evaluate(async ([p, b]) => {
  const r = await fetch(p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'advent' }, body: JSON.stringify(b) });
  return r.json();
}, [path, body]);
let navN = 0;
const open = (hash) => page.goto(`${BASE}/?n=${++navN}${hash}`);
const shot = async (name, full = false) => {
  if (only && !only.includes(name)) return;
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  console.log('saved', name);
};

// Home
await page.goto(BASE + '/#/');
await page.waitForSelector('.rules');
await page.evaluate(() => document.fonts.ready);
await shot('01-home');
await shot('01-home-full', true);

// Login page
await page.goto(BASE + '/#/entra/ludovica');
await page.waitForSelector('#pw');
await shot('02-login');

// Admin test mode: Ludovica on 9 December with some solved days
await post('/api/login', { user: 'admin', password: ADMIN });
await post('/api/admin/reset', { scope: 'test', confirm: 'RESET' });
for (const d of [1, 2, 3, 5, 6, 7]) await post('/api/admin/day?store=test', { user: 'ludovica', day: d, action: 'solve' });
const preview = (user, date, extra = {}) => page.evaluate(([u, dt, ex]) => sessionStorage.setItem('advent-preview', JSON.stringify({ user: u, date: dt, save: true, any: false, ...ex })), [user, date, extra]);
await preview('ludovica', '2026-12-09');
await open('/#/calendario');
await page.waitForSelector('.grid');
await shot('03-calendar');
await shot('03-calendar-full', true);

// A riddle day (day 10 on 10 December)
await preview('ludovica', '2026-12-10');
await open('/#/porta/10');
await page.waitForSelector('.question');
await shot('04-riddle');
await page.fill('#ans', 'bacchetta');
await page.click('[data-submit]');
await page.waitForTimeout(500);
await shot('05-riddle-wrong');
await page.fill('#ans', 'il Cappello parlante!');
await page.click('[data-submit]');
await page.waitForSelector('.reveal');
await page.waitForTimeout(400);
await shot('06-reveal');

// Rebecca calendar
for (const d of [1, 2, 3, 4]) await post('/api/admin/day?store=test', { user: 'rebecca', day: d, action: 'solve' });
await preview('rebecca', '2026-12-06');
await open('/#/calendario');
await page.waitForSelector('.grid');
await shot('07-calendar-rebecca');

// Minigames: all doors open
const games = (process.env.GAMES || '').split(',').filter(Boolean);
if (games.length) await post('/api/admin/reset', { scope: 'test', confirm: 'RESET' });
for (const g of games) {
  const [user, day] = g.split(':');
  await preview(user, '2026-12-24', { any: true, save: false });
  await open(`/#/porta/${day}`);
  await page.waitForSelector('[data-start]');
  await shot(`game-${user}-${day}-rules`);
  await page.click('[data-start]');
  await page.waitForTimeout(1200);
  await shot(`game-${user}-${day}-play`);
}

// Admin page
await page.evaluate(() => sessionStorage.clear());
await open('/#/admin');
await page.waitForSelector('.admin-table');
await shot('08-admin');

await browser.close();
