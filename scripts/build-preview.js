// Builds ONE self-contained HTML file that runs the whole site (front end AND
// the server code, in the browser) so the site can be tried before deploying.
// It contains all the secrets (answers, words, photos): SPOILER, do not share.
// Run: npm run preview   ->   preview/anteprima-SPOILER.html
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
// Passwords for the preview come from .dev.vars (git-ignored), never from the repo.
const V = {};
for (const f of ['.dev.vars', '.dev.vars.example']) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) { const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !(m[1] in V)) V[m[1]] = m[2]; }
}
const modules = new Map(); // abs path -> id

function idFor(abs) {
  if (!modules.has(abs)) modules.set(abs, `m:${path.relative(root, abs).replace(/\\/g, '/')}`);
  return modules.get(abs);
}
const sources = new Map();
function load(abs) {
  if (sources.has(abs)) return;
  sources.set(abs, null);
  let code = fs.readFileSync(abs, 'utf8');
  const rewrite = (spec) => {
    if (!spec.startsWith('.')) return spec;
    const dep = path.resolve(path.dirname(abs), spec);
    load(dep);
    return idFor(dep);
  };
  code = code.replace(/(\bfrom\s*)(['"])([^'"]+)\2/g, (_, a, q, s) => `${a}${q}${rewrite(s)}${q}`);
  code = code.replace(/(\bimport\s*\(\s*)(['"])([^'"]+)\2/g, (_, a, q, s) => `${a}${q}${rewrite(s)}${q}`);
  code = code.replace(/^(\s*import\s*)(['"])([^'"]+)\2/gm, (_, a, q, s) => `${a}${q}${rewrite(s)}${q}`);
  sources.set(abs, code);
  idFor(abs);
}

load(path.join(root, 'public/js/app.js'));
for (const f of fs.readdirSync(path.join(root, 'public/js/games'))) load(path.join(root, 'public/js/games', f));
load(path.join(root, 'src/server/router.js'));

const imports = {};
for (const [abs, code] of sources) imports[idFor(abs)] = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;

const demo = `
import { handle } from '${idFor(path.join(root, 'src/server/router.js'))}';
import { PHOTOS } from '${idFor(path.join(root, 'src/server/photos.js'))}';
// In-browser stand-in for Cloudflare KV, saved in localStorage.
const KEY = 'advent-preview-kv';
const store = JSON.parse(localStorage.getItem(KEY) || '{}');
const kv = {
  async get(k) { const e = store[k]; if (!e) return null; if (e.exp && e.exp < Date.now()) { delete store[k]; return null; } return e.v; },
  async put(k, v, o = {}) { store[k] = { v: String(v), exp: o.expirationTtl ? Date.now() + o.expirationTtl * 1000 : null }; localStorage.setItem(KEY, JSON.stringify(store)); },
  async delete(k) { delete store[k]; localStorage.setItem(KEY, JSON.stringify(store)); },
};
const env = { PASSWORD_LUDOVICA: ${JSON.stringify(V.PASSWORD_LUDOVICA || 'ludovica')}, PASSWORD_REBECCA: ${JSON.stringify(V.PASSWORD_REBECCA || 'rebecca')}, ADMIN_PASSWORD: ${JSON.stringify(V.ADMIN_PASSWORD || 'admin')}, SESSION_SECRET: 'preview-only-secret-preview-only', ADVENT_YEAR: '2026', ADVENT_KV: kv, OFFLINE_PREVIEW: true };
let cookie = sessionStorage.getItem('advent-preview-cookie') || '';
const realFetch = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input.url;
  if (!url.startsWith('/api/')) return realFetch(input, init);
  const headers = new Map(Object.entries(init.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
  if (cookie) headers.set('cookie', cookie);
  const req = { url: 'https://anteprima.local' + url, method: init.method || 'GET', headers: { get: (k) => headers.get(k.toLowerCase()) ?? null }, json: async () => JSON.parse(init.body || '{}') };
  const res = await handle(req, env);
  const set = res.headers.get('x-preview-set-cookie');
  if (set) { cookie = /Max-Age=0/.test(set) ? '' : set.split(';')[0]; sessionStorage.setItem('advent-preview-cookie', cookie); }
  return res;
};
// Photos: served from memory in the preview.
new MutationObserver(() => {
  document.querySelectorAll('img[src^="/api/photo"]').forEach(async (img) => {
    const r = await window.fetch(img.getAttribute('src'));
    if (r.ok) img.src = URL.createObjectURL(await r.blob());
  });
}).observe(document.body, { childList: true, subtree: true });
await import('${idFor(path.join(root, 'public/js/app.js'))}');
`;

let html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'public/css/style.css'), 'utf8');
const iconSvg = fs.readFileSync(path.join(root, 'public/icons/icon.svg'));
html = html
  .replace(/<link rel="stylesheet" href="\/css\/style\.css[^"]*">/, () => `<style>${css}</style>`)
  .replace(/<script type="module" src="\/js\/app\.js[^"]*"><\/script>/, () => `<script type="importmap">${JSON.stringify({ imports })}</script>\n<script type="module">${demo}</script>`)
  .replace(/<link rel="(apple-touch-icon|manifest)"[^>]*>\n?/g, '')
  .replace('href="/icons/icon.svg"', `href="data:image/svg+xml;base64,${iconSvg.toString('base64')}"`)
  .replace('<title>Calendario dell\'Avvento</title>', '<title>ANTEPRIMA - Calendario dell\'Avvento</title>')
  .replace('<body>', `<body>\n<div style="position:fixed;bottom:0;left:0;right:0;z-index:100;background:#ffd166;color:#1a1f36;font:700 12px sans-serif;text-align:center;padding:2px">ANTEPRIMA · non condividere</div>`);
fs.mkdirSync(path.join(root, 'preview'), { recursive: true });
fs.writeFileSync(path.join(root, 'preview/anteprima-SPOILER.html'), html);
console.log(`preview/anteprima-SPOILER.html (${Math.round(html.length / 1024)} KB, ${sources.size} modules)`);
