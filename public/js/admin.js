// Admin area (Susanna only). Everything here is checked again on the server:
// a normal user cannot call the admin API even if she finds this page.
import { T, USER_STYLE } from './texts.js';
import { api, setPreview, getPreview } from './api.js';

const A = T.admin;

export async function renderAdmin(app, { me, setMe, go, toast, esc }) {
  document.documentElement.style.setProperty('--accent', '#ffd166');
  if (me?.role !== 'admin') return renderAdminLogin(app, { setMe, go, toast });

  const store = sessionStorage.getItem('advent-admin-store') || 'real';
  const r = await api(`/api/admin/overview?store=${store}`);
  if (!r.ok) { setMe(null); return renderAdminLogin(app, { setMe, go, toast }); }
  const o = r.data;
  const prev = getPreview() || { user: 'ludovica', date: o.serverDate < `${o.year}-12-01` ? `${o.year}-12-01` : o.serverDate, save: true, any: false };

  const table = (u) => `
    <h2 class="h2" style="color:${USER_STYLE[u].accent}">${esc(o.users[u].name)}</h2>
    <div class="admin-table" role="table">
      ${o.users[u].days.map((d) => `
        <div class="admin-row ${d.solvedAt ? 'is-solved' : ''}" role="row">
          <div class="ad-day">${d.day}</div>
          <div class="ad-main">
            <div><b>${esc(d.title)}</b> <span class="muted">· ${d.type === 'riddle' ? 'indovinello' : esc(d.game)}</span></div>
            <div>🔑 <b class="gold">${esc(d.word)}</b>${d.answer ? ` <span class="muted">· risposta: ${esc(d.answer)}</span>` : ''}</div>
            <div class="muted small">${d.solvedAt ? `✅ ${A.solvedAt}: ${new Date(d.solvedAt).toLocaleString('it-IT', { timeZone: 'Europe/Rome' })}` : '—'}
              ${d.attempts ? ` · ${A.attempts}: ${d.attempts}` : ''}${d.unlocked ? ' · 🔓 sbloccata' : ''}</div>
            <div class="ad-actions">
              ${d.unlocked ? `<button class="btn ghost small" data-act="lock" data-u="${u}" data-d="${d.day}">${A.lock}</button>`
                : `<button class="btn ghost small" data-act="unlock" data-u="${u}" data-d="${d.day}">${A.unlock}</button>`}
              <button class="btn ghost small" data-act="solve" data-u="${u}" data-d="${d.day}">${A.solve}</button>
              <button class="btn ghost small" data-act="reset" data-u="${u}" data-d="${d.day}">${A.reset}</button>
            </div>
          </div>
        </div>`).join('')}
    </div>`;

  app.innerHTML = `
    <div class="topbar"><a class="icon-btn" href="#/">←</a><span class="spacer"></span>
      <button class="icon-btn" data-logout>${T.logout}</button></div>
    <h1 class="h-title">${A.title}</h1>
    <p class="lead">${A.serverDate}: <b>${esc(o.serverDate)}</b> · porte perse aperte: <b>${o.allowMissed ? 'sì' : 'no'}</b></p>

    <section class="card" style="margin-top:16px">
      <h2 class="h2" style="margin-top:0">${A.testMode}</h2>
      <p class="muted">${A.testHelp}</p>
      <div class="field"><label for="tu">${A.asUser}</label>
        <select id="tu">${Object.keys(USER_STYLE).map((u) => `<option value="${u}" ${prev.user === u ? 'selected' : ''}>${USER_STYLE[u].name}</option>`).join('')}</select></div>
      <div class="field"><label for="td">${A.simDate}</label><input id="td" type="date" value="${esc(prev.date)}"></div>
      <label class="check-row"><input id="ts" type="checkbox" ${prev.save ? 'checked' : ''}> ${A.saveTest}</label>
      <label class="check-row"><input id="ta" type="checkbox" ${prev.any ? 'checked' : ''}> ${A.allOpen}</label>
      <button class="btn green" data-preview style="width:100%;margin-top:12px">${A.openPreview}</button>
      <button class="btn ghost small" data-reset="test" style="width:100%;margin-top:10px">${A.resetTest}</button>
    </section>

    <div class="seg" role="tablist" style="margin-top:20px">
      <button class="btn small ${store === 'real' ? '' : 'ghost'}" data-store="real">${A.real}</button>
      <button class="btn small ${store === 'test' ? '' : 'ghost'}" data-store="test">${A.test}</button>
    </div>
    ${Object.keys(o.users).map(table).join('')}

    <section class="card" style="margin-top:24px;display:grid;gap:10px">
      <a class="btn ghost small" href="/api/admin/export" download="avvento-backup.json">${A.export}</a>
      <label class="btn ghost small" style="cursor:pointer">${A.import}<input type="file" accept="application/json" data-import hidden></label>
      <button class="btn red small" data-reset="all">${A.resetAll}</button>
    </section>`;

  const reload = () => renderAdmin(app, { me, setMe, go, toast, esc });

  app.querySelector('[data-logout]').addEventListener('click', async () => {
    await api('/api/logout', {}); setMe(null); setPreview(null); go('#/');
  });
  app.querySelectorAll('[data-store]').forEach((b) => b.addEventListener('click', () => {
    sessionStorage.setItem('advent-admin-store', b.dataset.store); reload();
  }));
  app.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', async () => {
    const res = await api(`/api/admin/day?store=${store}`, { user: b.dataset.u, day: Number(b.dataset.d), action: b.dataset.act });
    toast(res.ok ? A.done : 'Errore'); reload();
  }));
  app.querySelector('[data-preview]').addEventListener('click', () => {
    setPreview({
      user: app.querySelector('#tu').value,
      date: app.querySelector('#td').value || prev.date,
      save: app.querySelector('#ts').checked,
      any: app.querySelector('#ta').checked,
    });
    go('#/calendario');
  });
  app.querySelectorAll('[data-reset]').forEach((b) => b.addEventListener('click', async () => {
    const scope = b.dataset.reset;
    // A typed confirmation (no browser dialogs for the test, but a prompt is fine here).
    const ok = scope === 'test' ? true : window.prompt(A.resetConfirm) === 'RESET';
    if (!ok) return;
    const res = await api('/api/admin/reset', { scope, confirm: 'RESET' });
    toast(res.ok ? A.done : 'Errore'); reload();
  }));
  app.querySelector('[data-import]').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (window.prompt(A.resetConfirm) !== 'RESET') return;
      const res = await api('/api/admin/import', data);
      toast(res.ok ? A.done : 'Errore'); reload();
    } catch { toast('File non valido'); }
  });
}

function renderAdminLogin(app, { setMe, go, toast }) {
  app.innerHTML = `
    <div class="topbar"><a class="icon-btn" href="#/">←</a></div>
    <h1 class="h-title">${A.title}</h1>
    <form class="card" style="margin-top:18px" novalidate>
      <div class="field"><label for="apw">${A.password}</label>
        <input id="apw" name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off"></div>
      <p class="msg err"></p>
      <button class="btn" type="submit" style="width:100%">${A.enter}</button>
    </form>`;
  app.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await api('/api/login', { user: 'admin', password: e.target.password.value });
    if (r.ok) { setMe({ role: 'admin' }); go('#/admin'); } else {
      e.target.querySelector('.msg').textContent = r.status === 429 ? T.loginTooMany : T.loginWrong;
      toast(T.loginWrong);
    }
  });
}
