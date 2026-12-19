// Simple spaced repetition (Leitner boxes with growing intervals).
// box 0 = new/failed, interval grows as the learner keeps remembering.
const DAY = 86400000;
const INTERVALS = [0, 1, 2, 4, 7, 14, 30, 60, 120]; // days per box

export function today(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export function newCard() {
  return { box: 0, due: 0, reps: 0, lapses: 0, last: 0 };
}

// grade: 0 = lupa (again), 1 = sulit (hard), 2 = bisa (good), 3 = mudah (easy)
export function review(card, grade, now = Date.now()) {
  const c = { ...card, reps: card.reps + 1, last: now };
  if (grade === 0) {
    c.box = Math.max(0, Math.min(c.box, 1) - 1);
    c.lapses += 1;
    c.due = now + 10 * 60000; // again in 10 minutes (same session or later today)
    return c;
  }
  if (grade === 1) c.box = Math.max(1, c.box);
  if (grade === 2) c.box = Math.min(INTERVALS.length - 1, c.box + 1);
  if (grade === 3) c.box = Math.min(INTERVALS.length - 1, c.box + 2);
  const days = INTERVALS[c.box] || 1;
  // due at 4am local after N days so reviews line up with mornings
  const d = new Date(now + days * DAY);
  d.setHours(4, 0, 0, 0);
  c.due = d.getTime();
  return c;
}

export function isDue(card, now = Date.now()) {
  return card && card.reps > 0 && card.due <= now;
}

export function isLearned(card) {
  return card && card.box >= 2;
}
