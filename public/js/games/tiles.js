// Helper: cut an SVG scene into n x n tiles (each tile is the same drawing
// with a different viewBox), used by the sliding puzzle and the jigsaw.
import { SCENES } from '../art.js';

export function tileSvg(image, n, index) {
  const full = (SCENES[image] || SCENES.tree)();
  const inner = full.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const s = 300 / n;
  const x = (index % n) * s;
  const y = Math.floor(index / n) * s;
  return `<svg viewBox="${x} ${y} ${s} ${s}" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
}

export function fullSvg(image) {
  return (SCENES[image] || SCENES.tree)();
}
