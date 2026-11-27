// Date logic. Everything is decided with the SERVER clock in the Europe/Rome
// time zone, so changing the phone's clock does not open a door early.

export const TIME_ZONE = 'Europe/Rome';

/** "YYYY-MM-DD" of the given instant (ms) as seen in Rome. */
export function romeDateString(ms) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date(ms));
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** True for a well formed "YYYY-MM-DD" string. */
export function isDateString(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

/**
 * Which advent day is "today" for a Rome date string.
 *   0       -> before 1 December (nothing open yet)
 *   1..N    -> the door of that day is today's door
 *   N+1     -> the advent is over (all days are in the past)
 */
export function adventDay(dateStr, year, numDays = 24) {
  const start = `${year}-12-01`;
  const last = `${year}-12-${String(numDays).padStart(2, '0')}`;
  if (dateStr < start) return 0;
  if (dateStr > last) return numDays + 1;
  return Number(dateStr.slice(8, 10));
}

/**
 * State of one door.
 *   solved   : already solved (word visible)
 *   today    : today's door (open)
 *   missed   : a past day not solved yet (open only if allowMissed)
 *   unlocked : opened early by the admin
 *   locked   : a future day
 */
export function dayState({ day, today, solved, allowMissed, unlocked }) {
  if (solved) return { state: 'solved', open: true };
  if (day === today) return { state: 'today', open: true };
  if (day < today) return { state: 'missed', open: !!allowMissed || !!unlocked };
  if (unlocked) return { state: 'unlocked', open: true };
  return { state: 'locked', open: false };
}
