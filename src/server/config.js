// Configuration read from environment variables (with safe defaults).

export function getConfig(env = {}) {
  return {
    year: Number(env.ADVENT_YEAR || 2026),
    numDays: 24,
    allowMissed: String(env.ALLOW_MISSED_DAYS ?? 'true').toLowerCase() !== 'false',
    passwords: {
      ludovica: env.PASSWORD_LUDOVICA,
      rebecca: env.PASSWORD_REBECCA,
      admin: env.ADMIN_PASSWORD,
    },
    secret: env.SESSION_SECRET,
    kv: env.ADVENT_KV,
    // Wrong passwords allowed per IP in 15 minutes before a short pause.
    loginMaxFails: 8,
    loginWindowSec: 15 * 60,
  };
}

/** Hints: first after 1 wrong answer, second after 3 wrong answers. */
export const HINT_THRESHOLDS = [1, 3];

/** Default minimum plausible play time (seconds) for each minigame. */
export const MIN_SECONDS = {
  memory: 12, slide: 10, catch: 15, wordsearch: 15, anagram: 6, spot: 10,
  maze: 6, dots: 6, quiz: 10, simon: 10, jigsaw: 12, hangman: 8, finale: 30,
};
