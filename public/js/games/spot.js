// Spot the 5 differences between the two pictures (tap them on the lower one).
import { T } from '../texts.js';

// Each scene: a function that draws it; `d` tells which differences are applied.
// diffs: the 5 spots (x, y in the 300x200 viewBox).
const SCENES = {
  casetta: {
    diffs: [[60, 40], [200, 70], [262, 148], [108, 158], [173, 114]],
    draw: (d) => `
      <rect width="300" height="200" fill="#16234a"/>
      ${d[0] ? '' : '<circle cx="60" cy="40" r="16" fill="#fff3b0"/>'}
      <circle cx="30" cy="20" r="1.5" fill="#fff"/><circle cx="120" cy="30" r="1.5" fill="#fff"/><circle cx="250" cy="25" r="1.5" fill="#fff"/>
      <path d="M0 160q150-30 300 0v40H0z" fill="#e8f1ff"/>
      <rect x="${d[1] ? 210 : 186}" y="58" width="12" height="24" fill="#8d5524"/>
      <rect x="150" y="90" width="90" height="70" fill="#e9c46a"/>
      <path d="M140 92l55-42 55 42z" fill="#e63946"/>
      <rect x="162" y="104" width="22" height="20" fill="${d[4] ? '#2b3f7a' : '#ffd166'}"/>
      <rect x="206" y="104" width="22" height="20" fill="#ffd166"/>
      <rect x="186" y="126" width="18" height="34" fill="#5e3713"/>
      <path d="M60 170l22-40 22 40z" fill="#2a9d8f"/><path d="M66 150l16-30 16 30z" fill="#2a9d8f"/>
      <circle cx="82" cy="146" r="3" fill="#e63946"/>
      ${d[3] ? '' : '<rect x="96" y="150" width="24" height="16" rx="2" fill="#ef476f"/><rect x="106" y="150" width="4" height="16" fill="#fff"/>'}
      <circle cx="262" cy="160" r="12" fill="#fff"/><circle cx="262" cy="138" r="9" fill="#fff"/>
      <path d="M262 138l9 2-9 2z" fill="#f77f00"/><circle cx="259" cy="135" r="1.3" fill="#223"/>
      <path d="M252 148h20" stroke="${d[2] ? '#2a9d8f' : '#e63946'}" stroke-width="4"/>`,
  },
  salotto: {
    diffs: [[60, 60], [150, 60], [240, 96], [110, 155], [210, 157]],
    draw: (d) => `
      <rect width="300" height="200" fill="#f3e3c3"/>
      <rect y="150" width="300" height="50" fill="#b07040"/>
      <rect x="35" y="35" width="50" height="50" fill="#9fc5ff" stroke="#fff" stroke-width="5"/>
      ${d[0] ? '<circle cx="60" cy="60" r="0"/>' : '<circle cx="50" cy="50" r="2" fill="#fff"/><circle cx="70" cy="62" r="2" fill="#fff"/><circle cx="58" cy="72" r="2" fill="#fff"/>'}
      <circle cx="150" cy="40" r="22" fill="none" stroke="#2a9d8f" stroke-width="9"/>
      <circle cx="150" cy="${d[1] ? 62 : 60}" r="5" fill="${d[1] ? '#4361ee' : '#e63946'}"/>
      <path d="M240 40l30 50h-60z" fill="#2a9d8f"/><path d="M240 70l35 55h-70z" fill="#2a9d8f"/>
      <rect x="234" y="125" width="12" height="25" fill="#8d5524"/>
      <circle cx="232" cy="80" r="4" fill="#ffd166"/><circle cx="252" cy="108" r="4" fill="#e63946"/>
      ${d[2] ? '' : '<circle cx="240" cy="96" r="4" fill="#4fd1c5"/>'}
      <path d="M240 30l3 6 6 1-5 4 2 6-6-3-6 3 2-6-5-4 6-1z" fill="#ffd166"/>
      <rect x="90" y="140" width="40" height="${d[3] ? 30 : 24}" rx="3" fill="#e63946"/><rect x="106" y="140" width="8" height="${d[3] ? 30 : 24}" fill="#ffd166"/>
      <rect x="190" y="146" width="40" height="22" rx="3" fill="${d[4] ? '#ffd166' : '#4361ee'}"/><rect x="206" y="146" width="8" height="22" fill="#fff"/>
      <rect x="20" y="120" width="40" height="40" rx="4" fill="#8d5524"/><rect x="26" y="126" width="28" height="20" fill="#16234a"/>
      <path d="M30 146c3-8 6-12 10-16 4 4 7 8 10 16z" fill="#f77f00"/>`,
  },
};

export function create(area, p, ctx) {
  const scene = SCENES[p.scene] || SCENES.casetta;
  const radius = p.bigTargets ? 34 : 24;
  let lives = p.lives || 5;
  const found = new Set();
  const svg = (d, cls) => `<svg class="spot ${cls}" viewBox="0 0 300 200" preserveAspectRatio="none">${scene.draw(d)}<g class="marks"></g></svg>`;
  area.innerHTML = `<div class="spot-wrap">${svg([0, 0, 0, 0, 0], 'top')}${svg([1, 1, 1, 1, 1], 'bottom')}</div>`;
  const bottom = area.querySelector('.spot.bottom');
  const marks = [...area.querySelectorAll('.marks')];
  const info = () => ctx.info(`${T.diffsFound(found.size)}${lives < 50 ? ` · ${T.lives}: ${'❤️'.repeat(Math.max(0, lives))}` : ''}`);
  info();
  ctx.startTimer(p.timeLimit || 120);
  const onTap = (e) => {
    const r = bottom.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 300;
    const y = ((e.clientY - r.top) / r.height) * 200;
    const hit = scene.diffs.findIndex(([dx, dy], i) => !found.has(i) && Math.hypot(dx - x, dy - y) < radius);
    if (hit >= 0) {
      found.add(hit);
      const [dx, dy] = scene.diffs[hit];
      marks.forEach((m) => m.insertAdjacentHTML('beforeend', `<circle cx="${dx}" cy="${dy}" r="18" fill="none" stroke="#2ec4b6" stroke-width="4"/>`));
      ctx.sound.good();
      info();
      if (found.size === scene.diffs.length) setTimeout(ctx.win, 600);
    } else {
      lives--;
      ctx.sound.bad();
      const m = marks[1];
      m.insertAdjacentHTML('beforeend', `<text class="miss" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">✕</text>`);
      setTimeout(() => m.querySelector('.miss')?.remove(), 600);
      info();
      if (lives <= 0) ctx.lose('lives');
    }
  };
  bottom.addEventListener('click', onTap);
  return { destroy() { bottom.removeEventListener('click', onTap); } };
}
