// Tolerant answer checking: ignores case, accents, punctuation, extra spaces
// and a leading Italian article ("il", "la", "l'", "un", ...).

const ARTICLES = ['il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', 'l', 'un', 'del', 'della', 'dei', 'delle'];

export function normalize(text) {
  let s = String(text ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '') // remove accents
    .toLowerCase()
    .replace(/[’'`´]/g, ' ')                           // apostrophes -> space (l'albero -> l albero)
    .replace(/[^a-z0-9 ]+/g, ' ')                      // punctuation -> space
    .replace(/\s+/g, ' ')
    .trim();
  const words = s.split(' ');
  if (words.length > 1 && ARTICLES.includes(words[0])) words.shift();
  return words.join(' ');
}

/** Compact form without spaces, so "pan di zenzero" == "pandizenzero". */
function compact(text) {
  return normalize(text).replace(/ /g, '');
}

/** True if `given` matches one of the accepted answers. */
export function isCorrect(given, accepted) {
  const g = compact(given);
  if (!g) return false;
  return accepted.some((a) => compact(a) === g);
}
