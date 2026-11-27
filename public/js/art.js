// Original SVG artwork (all drawn here in code, no external images).

// ---------- small decorations (viewBox 0 0 64 64) ----------
export const ICONS = {
  star: `<path d="M32 6l7.6 16.4 17.9 2-13.3 12.2 3.7 17.6L32 45.3 16.1 54.2l3.7-17.6L6.5 24.4l17.9-2z" fill="#ffd166" stroke="#e0a400" stroke-width="2" stroke-linejoin="round"/>`,
  bell: `<path d="M32 10c-10 0-15 8-15 18v10l-5 8h40l-5-8V28c0-10-5-18-15-18z" fill="#ffd166" stroke="#c98a00" stroke-width="2"/><circle cx="32" cy="50" r="5" fill="#c98a00"/><path d="M26 8h12" stroke="#d62839" stroke-width="5" stroke-linecap="round"/>`,
  cane: `<path d="M38 58V22a8 8 0 0 0-16 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M38 58V22a8 8 0 0 0-16 0" fill="none" stroke="#e63946" stroke-width="9" stroke-dasharray="5 6" stroke-linecap="round"/>`,
  stocking: `<path d="M24 8h18v26l-2 4c-2 6-8 14-18 14-6 0-10-4-10-9s5-8 10-10l2-1z" fill="#e63946"/><rect x="22" y="6" width="22" height="9" rx="3" fill="#fff"/><circle cx="30" cy="30" r="2.5" fill="#ffd166"/><circle cx="36" cy="38" r="2" fill="#ffd166"/>`,
  snowman: `<circle cx="32" cy="44" r="14" fill="#fff"/><circle cx="32" cy="22" r="10" fill="#fff"/><circle cx="28" cy="20" r="1.6" fill="#223"/><circle cx="36" cy="20" r="1.6" fill="#223"/><path d="M32 23l8 2-8 1z" fill="#f77f00"/><path d="M22 30h20" stroke="#e63946" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="40" r="1.6" fill="#223"/><circle cx="32" cy="47" r="1.6" fill="#223"/>`,
  mitten: `<path d="M20 40V20a10 10 0 0 1 20 0v4l4-4a5 5 0 0 1 7 7l-11 13z" fill="#2a9d8f"/><rect x="18" y="40" width="24" height="12" rx="3" fill="#fff"/><path d="M24 26h10M24 32h10" stroke="#fff" stroke-width="2" stroke-dasharray="2 3"/>`,
  gingerbread: `<circle cx="32" cy="16" r="9" fill="#c47a3a"/><path d="M20 28h24l8 6-4 4-6-3v8l6 13-6 2-6-11-6 11-6-2 6-13v-8l-6 3-4-4z" fill="#c47a3a"/><circle cx="29" cy="15" r="1.5" fill="#fff"/><circle cx="35" cy="15" r="1.5" fill="#fff"/><path d="M28 19q4 3 8 0" stroke="#fff" stroke-width="1.5" fill="none"/><circle cx="32" cy="32" r="1.8" fill="#e63946"/><circle cx="32" cy="38" r="1.8" fill="#2a9d8f"/>`,
  ornament: `<circle cx="32" cy="38" r="18" fill="#e63946"/><path d="M15 36q17 8 34 0" stroke="#ffd166" stroke-width="3" fill="none"/><path d="M15 42q17 -6 34 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><rect x="27" y="14" width="10" height="7" rx="2" fill="#ffd166"/><circle cx="25" cy="31" r="3" fill="#fff" opacity=".5"/>`,
  holly: `<path d="M30 34c-6-10-18-8-22-14 0 8 2 14 8 16-4 4-2 10 0 12 6-6 12-8 14-14z" fill="#2a9d8f"/><path d="M34 34c6-10 18-8 22-14 0 8-2 14-8 16 4 4 2 10 0 12-6-6-12-8-14-14z" fill="#21867a"/><circle cx="28" cy="36" r="5" fill="#e63946"/><circle cx="36" cy="36" r="5" fill="#d62839"/><circle cx="32" cy="30" r="5" fill="#ef476f"/>`,
  candle: `<rect x="24" y="24" width="16" height="32" rx="3" fill="#fff"/><path d="M24 30h16M24 38h16M24 46h16" stroke="#e63946" stroke-width="3"/><path d="M32 6c5 6 6 10 0 16-6-6-5-10 0-16z" fill="#ffb703"/><path d="M32 12c2 3 2 5 0 8-2-3-2-5 0-8z" fill="#fff3b0"/>`,
  snowflake: `<g stroke="#bde0fe" stroke-width="4" stroke-linecap="round"><path d="M32 6v52M9.5 19l45 26M9.5 45l45-26"/><path d="M26 10l6 6 6-6M26 54l6-6 6 6M10 27l8-2-2-8M54 37l-8 2 2 8M10 37l8 2-2 8M54 27l-8-2 2-8" fill="none"/></g>`,
  tree: `<path d="M32 6l14 18h-7l11 14h-8l12 14H10l12-14h-8l11-14h-7z" fill="#2a9d8f"/><rect x="28" y="52" width="8" height="8" fill="#8d5524"/><circle cx="28" cy="30" r="2.5" fill="#ffd166"/><circle cx="37" cy="40" r="2.5" fill="#e63946"/><circle cx="24" cy="46" r="2.5" fill="#bde0fe"/><circle cx="40" cy="20" r="2" fill="#e63946"/>`,
  gift: `<rect x="10" y="26" width="44" height="30" rx="3" fill="#e63946"/><rect x="8" y="18" width="48" height="10" rx="3" fill="#d62839"/><rect x="28" y="18" width="8" height="38" fill="#ffd166"/><path d="M32 18c-4-10-16-10-12-2 2 3 8 2 12 2zm0 0c4-10 16-10 12-2-2 3-8 2-12 2z" fill="#ffd166"/>`,
  moon: `<path d="M40 8a24 24 0 1 0 16 38A20 20 0 0 1 40 8z" fill="#fff3b0"/><circle cx="26" cy="36" r="3" fill="#f2e394"/><circle cx="34" cy="48" r="2" fill="#f2e394"/>`,
  mug: `<rect x="12" y="24" width="32" height="30" rx="5" fill="#e63946"/><path d="M44 30h4a7 7 0 0 1 0 14h-4" stroke="#e63946" stroke-width="5" fill="none"/><rect x="14" y="22" width="28" height="7" rx="3" fill="#8d5524"/><path d="M22 18c-3-4 3-6 0-10M30 18c-3-4 3-6 0-10M38 18c-3-4 3-6 0-10" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><path d="M20 38h16" stroke="#fff" stroke-width="3" stroke-dasharray="3 3"/>`,
  wreath: `<circle cx="32" cy="32" r="19" fill="none" stroke="#2a9d8f" stroke-width="11"/><circle cx="32" cy="32" r="19" fill="none" stroke="#21867a" stroke-width="5" stroke-dasharray="4 6"/><circle cx="20" cy="22" r="3" fill="#e63946"/><circle cx="46" cy="28" r="3" fill="#e63946"/><circle cx="40" cy="47" r="3" fill="#e63946"/><path d="M32 50l-7 8M32 50l7 8" stroke="#e63946" stroke-width="4"/><circle cx="32" cy="50" r="4" fill="#d62839"/>`,
  bow: `<path d="M32 32C20 16 6 20 10 32s16 6 22 0zm0 0c12-16 26-12 22 0s-16 6-22 0z" fill="#ef476f"/><path d="M30 34l-8 22 6-2 4 4zm4 0l8 22-6-2-4 4z" fill="#d62839"/><circle cx="32" cy="32" r="5" fill="#d62839"/>`,
  lantern: `<path d="M24 14h16l4 8v26l-4 8H24l-4-8V22z" fill="#264653"/><rect x="24" y="22" width="16" height="26" rx="2" fill="#ffd166"/><path d="M32 28c3 4 3 6 0 10-3-4-3-6 0-10z" fill="#f77f00"/><path d="M26 14q6-10 12 0" stroke="#264653" stroke-width="3" fill="none"/>`,
  pinecone: `<ellipse cx="32" cy="36" rx="14" ry="20" fill="#8d5524"/><g fill="#b07040"><path d="M22 28q10 6 20 0M20 36q12 6 24 0M22 44q10 6 20 0M25 51q7 4 14 0"/></g><path d="M22 28q10 6 20 0M20 36q12 6 24 0M22 44q10 6 20 0" stroke="#5e3713" stroke-width="2" fill="none"/><path d="M28 14c-6-4-14 0-14 0s6 6 14 4M36 14c6-4 14 0 14 0s-6 6-14 4" fill="#2a9d8f"/>`,
  hat: `<path d="M14 46C18 26 30 12 46 14c-6 6-6 18-4 32z" fill="#e63946"/><rect x="10" y="44" width="40" height="10" rx="5" fill="#fff"/><circle cx="48" cy="14" r="6" fill="#fff"/>`,
  cookie: `<circle cx="32" cy="32" r="22" fill="#d4a373"/><circle cx="32" cy="32" r="22" fill="none" stroke="#b07040" stroke-width="3"/><circle cx="24" cy="24" r="3" fill="#5e3713"/><circle cx="38" cy="22" r="2.5" fill="#5e3713"/><circle cx="40" cy="38" r="3" fill="#5e3713"/><circle cx="26" cy="40" r="2.5" fill="#5e3713"/><circle cx="32" cy="31" r="2" fill="#5e3713"/>`,
  heartPurple: `<path d="M32 54S8 40 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 30-24 30z" fill="#9b5de5"/><path d="M18 22a6 6 0 0 1 6-6" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`,
  heartPink: `<path d="M32 54S8 40 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 30-24 30z" fill="#ff5fa2"/><path d="M18 22a6 6 0 0 1 6-6" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`,
  heart: `<path d="M32 54S8 40 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 30-24 30z" fill="#ef476f"/><path d="M18 22a6 6 0 0 1 6-6" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`,
  sled: `<path d="M8 44h40a8 8 0 0 0 8-8" stroke="#ffd166" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M14 44v-6M40 44v-6" stroke="#ffd166" stroke-width="3"/><path d="M10 38h36l4-14H18z" fill="#e63946"/><rect x="22" y="14" width="14" height="12" rx="2" fill="#2a9d8f"/><path d="M29 14v12" stroke="#ffd166" stroke-width="3"/>`,
  // ----- Wizarding school (original drawings) -----
  wand: `<path d="M12 54L44 20" stroke="#5e3713" stroke-width="6" stroke-linecap="round"/><path d="M12 54l8-8" stroke="#3b220b" stroke-width="7" stroke-linecap="round"/><path d="M50 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffd166"/><circle cx="40" cy="12" r="1.6" fill="#fff"/><circle cx="56" cy="26" r="1.6" fill="#fff"/>`,
  glasses: `<circle cx="20" cy="34" r="11" fill="#bde0fe" fill-opacity=".35" stroke="#223" stroke-width="4"/><circle cx="44" cy="34" r="11" fill="#bde0fe" fill-opacity=".35" stroke="#223" stroke-width="4"/><path d="M31 32q1-3 2 0M9 32L4 28M55 32l5-4" stroke="#223" stroke-width="3" fill="none"/>`,
  bolt: `<path d="M36 4L14 36h14l-6 24 28-36H34z" fill="#ffd166" stroke="#e0a400" stroke-width="2" stroke-linejoin="round"/>`,
  owl: `<ellipse cx="32" cy="38" rx="17" ry="20" fill="#f8fbff"/><path d="M16 22l6 6M48 22l-6 6" stroke="#cfd6ea" stroke-width="4"/><circle cx="25" cy="32" r="6" fill="#ffd166"/><circle cx="39" cy="32" r="6" fill="#ffd166"/><circle cx="25" cy="32" r="2.6" fill="#223"/><circle cx="39" cy="32" r="2.6" fill="#223"/><path d="M30 38l2 4 2-4z" fill="#f77f00"/><path d="M24 48q8 4 16 0M26 53q6 3 12 0" stroke="#cfd6ea" stroke-width="2" fill="none"/>`,
  broom: `<path d="M50 6L26 38" stroke="#8d5524" stroke-width="5" stroke-linecap="round"/><path d="M26 34l8 8-14 18c-6-2-12-8-14-14z" fill="#e9c46a" stroke="#c98a00" stroke-width="2"/><path d="M24 38l-12 16M28 42L16 58" stroke="#c98a00" stroke-width="1.5"/><path d="M25 35l9 9" stroke="#e63946" stroke-width="3"/>`,
  snitch: `<path d="M24 32C14 20 4 22 4 28s10 8 20 4zM40 32c10-12 20-10 20-4s-10 8-20 4z" fill="#f8fbff" stroke="#cfd6ea" stroke-width="1.5"/><circle cx="32" cy="32" r="9" fill="#ffd166" stroke="#e0a400" stroke-width="2"/><path d="M26 28q6 4 12 0" stroke="#e0a400" stroke-width="1.5" fill="none"/>`,
  witchhat: `<path d="M32 4c-4 10-10 26-14 40h28C42 32 40 20 32 4z" fill="#264653"/><path d="M32 4c4 4 10 6 14 4" stroke="#264653" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="46" rx="26" ry="7" fill="#1d3640"/><rect x="19" y="36" width="26" height="6" fill="#ffd166"/><path d="M27 20l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#ffd166"/>`,
  // ----- How I Met Your Mother (original drawings, seasons 1-6) -----
  horn: `<path d="M14 40c0-10 8-18 18-18s18 8 18 18" fill="none" stroke="#4361ee" stroke-width="6"/><circle cx="32" cy="40" r="10" fill="none" stroke="#4361ee" stroke-width="5"/><path d="M50 40l8-12v24z" fill="#4361ee"/><path d="M8 38h8v6H8z" fill="#2b3f9e"/><circle cx="30" cy="24" r="3" fill="#bde0fe"/>`,
  umbrella: `<path d="M8 32a24 22 0 0 1 48 0q-4-4-8 0-4-4-8 0-4-4-8 0-4-4-8 0-4-4-8 0-4-4-8 0z" fill="#ffd166" stroke="#e0a400" stroke-width="2"/><path d="M32 32v18a5 5 0 0 1-10 0" fill="none" stroke="#5e3713" stroke-width="3" stroke-linecap="round"/><path d="M32 10v-4" stroke="#5e3713" stroke-width="3"/>`,
  tie: `<path d="M24 6h16l-4 8h-8z" fill="#264653"/><path d="M28 14h8l6 32-10 12-10-12z" fill="#e63946"/><path d="M30 22l10 8M28 32l12 8M28 42l8 6" stroke="#ffd166" stroke-width="2"/><path d="M14 6l10 0 8 10 8-10h10" stroke="#fff" stroke-width="3" fill="none"/>`,
  beer: `<rect x="16" y="18" width="26" height="38" rx="4" fill="#f4b400"/><path d="M42 26h5a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6h-5" stroke="#cfd6ea" stroke-width="4" fill="none"/><path d="M14 18c0-6 6-8 9-5 2-5 10-5 12 0 3-3 9-1 9 5z" fill="#fff"/><path d="M22 28v20M30 28v20M36 28v20" stroke="#fff" stroke-width="2" opacity=".5"/>`,
  maple: `<path d="M32 4l5 12 7-4-2 14 10-6-3 10 8 2-12 10 2 6-13-2v14h-4V46l-13 2 2-6L7 32l8-2-3-10 10 6-2-14 7 4z" fill="#e63946"/>`,
  pineapple: `<ellipse cx="32" cy="42" rx="14" ry="18" fill="#f4b400"/><path d="M20 34l24 18M20 46l20-16M24 56l20-16M44 34L22 52" stroke="#c98a00" stroke-width="2"/><path d="M32 24c-2-8-8-14-14-14 4 4 6 8 8 14zm0 0c2-8 8-14 14-14-4 4-6 8-8 14zm0 0c0-8 0-14 0-20" stroke="#2a9d8f" stroke-width="4" fill="#2a9d8f" stroke-linejoin="round"/>`,
  goat: `<ellipse cx="30" cy="40" rx="16" ry="11" fill="#f1ece2"/><path d="M18 48v10M24 49v9M36 49v9M42 47v10" stroke="#8d7b68" stroke-width="3"/><circle cx="46" cy="28" r="8" fill="#f1ece2"/><path d="M42 21c-2-6 0-10 4-12M50 21c2-6 0-10-4-12" stroke="#8d7b68" stroke-width="2.5" fill="none"/><circle cx="48" cy="27" r="1.4" fill="#223"/><path d="M46 36v6" stroke="#cfc4b4" stroke-width="3"/>`,
  house: `<path d="M10 30L32 12l22 18v24H10z" fill="#e9c46a"/><path d="M6 32L32 10l26 22" stroke="#e63946" stroke-width="6" fill="none" stroke-linejoin="round"/><rect x="27" y="38" width="10" height="16" fill="#8d5524"/><rect x="15" y="34" width="8" height="8" fill="#ffd166" stroke="#8d5524" stroke-width="1.5"/><rect x="41" y="34" width="8" height="8" fill="#ffd166" stroke="#8d5524" stroke-width="1.5"/><path d="M6 32q10-4 26-22 16 18 26 22" stroke="#fff" stroke-width="3" fill="none"/>`,
};

export const ICON_ORDER = [
  'star', 'bell', 'cane', 'stocking', 'snowman', 'mitten', 'gingerbread', 'ornament',
  'holly', 'candle', 'snowflake', 'tree', 'gift', 'moon', 'mug', 'wreath',
  'bow', 'lantern', 'pinecone', 'hat', 'cookie', 'sled', 'house', 'heart',
];

export const MEMORY_SETS = {
  xmas: ICON_ORDER,
  himym: ['horn', 'umbrella', 'tie', 'beer', 'maple', 'pineapple', 'goat'],
  hp: ['wand', 'glasses', 'bolt', 'owl', 'broom', 'snitch', 'witchhat'],
  mixed: ['horn', 'umbrella', 'tie', 'beer', 'maple', 'wand', 'glasses', 'owl', 'broom', 'snitch', 'star', 'bell', 'snowman', 'gift', 'tree'],
};

export function icon(name, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">${ICONS[name] || ICONS.star}</svg>`;
}

/** The decoration behind door `day` (1..24). */
export function doorIcon(day) {
  return ICON_ORDER[(day - 1) % ICON_ORDER.length];
}

// ---------- big scenes (viewBox 0 0 300 300), used by the home page and the puzzles ----------

const STARS = [[30, 30], [70, 60], [120, 25], [180, 50], [230, 20], [270, 70], [40, 100], [260, 120], [150, 90], [95, 120]];

export function sceneTree() {
  const lights = [[150, 92, '#ffd166'], [132, 120, '#e63946'], [170, 128, '#bde0fe'], [120, 160, '#ffd166'], [150, 150, '#ef476f'],
    [182, 168, '#ffd166'], [112, 200, '#bde0fe'], [145, 192, '#e63946'], [180, 206, '#2ec4b6'], [130, 232, '#ffd166'], [168, 236, '#ef476f'], [105, 240, '#e63946'], [196, 244, '#bde0fe']];
  return `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="tg-sky" cx="50%" cy="20%" r="90%"><stop offset="0" stop-color="#2b3f7a"/><stop offset="1" stop-color="#0b1530"/></radialGradient>
  <radialGradient id="tg-glow"><stop offset="0" stop-color="#ffd166" stop-opacity=".55"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>
  <rect width="300" height="300" fill="url(#tg-sky)"/>
  ${STARS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.6}" fill="#fff" class="twinkle" style="animation-delay:${i * 0.37}s"/>`).join('')}
  <circle cx="245" cy="55" r="22" fill="#fff3b0"/><circle cx="255" cy="48" r="20" fill="#2b3f7a" opacity=".9"/>
  <path d="M0 250q80-30 150-10t150-6V300H0z" fill="#e8f1ff"/>
  <path d="M0 268q90-18 170-4t130-6V300H0z" fill="#cfdcf2"/>
  <circle cx="150" cy="170" r="120" fill="url(#tg-glow)"/>
  <path d="M150 60l40 55h-20l35 50h-22l40 60H77l40-60H95l35-50h-20z" fill="#2a9d8f"/>
  <path d="M150 60l40 55h-20l35 50h-22l40 60H150z" fill="#21867a"/>
  <path d="M118 132q32 18 66-4M106 182q46 22 90-6M98 222q55 18 106-6" stroke="#ffd166" stroke-width="3" fill="none" stroke-dasharray="1 8" stroke-linecap="round"/>
  <rect x="138" y="225" width="24" height="25" fill="#8d5524"/>
  ${lights.map(([x, y, c], i) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}" class="twinkle" style="animation-delay:${i * 0.23}s"/>`).join('')}
  <path d="M150 38l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#ffd166" stroke="#e0a400" stroke-width="2"/>
  <rect x="70" y="232" width="34" height="26" rx="3" fill="#e63946"/><rect x="84" y="232" width="6" height="26" fill="#ffd166"/>
  <rect x="196" y="236" width="40" height="22" rx="3" fill="#ffd166"/><rect x="212" y="236" width="7" height="22" fill="#e63946"/>
  <rect x="110" y="244" width="26" height="16" rx="3" fill="#4361ee"/><rect x="120" y="244" width="5" height="16" fill="#fff"/>
</svg>`;
}

export function sceneVillage() {
  const house = (x, y, w, h, wall, roof) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wall}"/>
    <path d="M${x - 6} ${y + 2}L${x + w / 2} ${y - h * 0.55}L${x + w + 6} ${y + 2}z" fill="${roof}"/>
    <path d="M${x - 6} ${y + 2}L${x + w / 2} ${y - h * 0.55}L${x + w + 6} ${y + 2}" stroke="#fff" stroke-width="4" fill="none"/>
    <rect x="${x + w * 0.15}" y="${y + h * 0.25}" width="${w * 0.25}" height="${w * 0.22}" fill="#ffd166"/>
    <rect x="${x + w * 0.6}" y="${y + h * 0.25}" width="${w * 0.25}" height="${w * 0.22}" fill="#ffd166"/>
    <rect x="${x + w * 0.4}" y="${y + h * 0.6}" width="${w * 0.2}" height="${h * 0.4}" fill="#5e3713"/>`;
  return `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="vg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1530"/><stop offset="1" stop-color="#3a4f8f"/></linearGradient></defs>
  <rect width="300" height="300" fill="url(#vg-sky)"/>
  ${STARS.map(([x, y], i) => `<circle cx="${x}" cy="${y * 0.8}" r="${1 + (i % 3) * 0.6}" fill="#fff"/>`).join('')}
  <circle cx="60" cy="60" r="26" fill="#fff3b0"/>
  <path d="M0 170l60-60 50 40 60-70 70 60 60-40v100H0z" fill="#5a6ea8"/>
  <path d="M60 110l14 14-14-4-12 6zM170 80l16 18-16-6-14 8zM300 130l-8 6 8 0z" fill="#fff"/>
  <path d="M0 200q150-40 300 0v100H0z" fill="#e8f1ff"/>
  ${house(30, 190, 60, 50, '#e76f51', '#264653')}
  ${house(120, 175, 70, 60, '#e9c46a', '#e63946')}
  ${house(215, 195, 55, 45, '#2a9d8f', '#8d5524')}
  <path d="M0 255q150-20 300 0v45H0z" fill="#fff"/>
  <path d="M95 250l12-24 12 24z M250 262l10-20 10 20z" fill="#21867a"/>
  <circle cx="200" cy="270" r="10" fill="#fff" stroke="#cfdcf2"/><circle cx="200" cy="254" r="7" fill="#fff" stroke="#cfdcf2"/><path d="M200 254l7 2-7 1z" fill="#f77f00"/>
</svg>`;
}

export const SCENES = { tree: sceneTree, village: sceneVillage };
