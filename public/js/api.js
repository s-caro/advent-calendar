// Talks to the server. In admin test mode it adds the preview parameters.

const PREVIEW_KEY = 'advent-preview';

export function getPreview() {
  try { return JSON.parse(sessionStorage.getItem(PREVIEW_KEY)); } catch { return null; }
}
export function setPreview(p) {
  if (p) sessionStorage.setItem(PREVIEW_KEY, JSON.stringify(p));
  else sessionStorage.removeItem(PREVIEW_KEY);
}

export function withPreview(path) {
  const p = getPreview();
  if (!p || path.startsWith('/api/admin') || path.startsWith('/api/login') || path.startsWith('/api/me') || path.startsWith('/api/logout')) return path;
  const q = new URLSearchParams({ as: p.user, date: p.date, save: p.save ? '1' : '0', any: p.any ? '1' : '0' });
  return `${path}${path.includes('?') ? '&' : '?'}${q}`;
}

export async function api(path, body) {
  const opts = { credentials: 'same-origin', headers: { 'x-requested-with': 'advent' } };
  if (body !== undefined) {
    opts.method = 'POST';
    opts.headers['content-type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(withPreview(path), opts);
  } catch {
    return { ok: false, status: 0, data: { error: 'network' } };
  }
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  return { ok: res.ok, status: res.status, data };
}
