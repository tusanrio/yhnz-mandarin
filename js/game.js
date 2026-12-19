// Family game rules: unit progress, family streak, weekly team goal, points, quests.
import { MEMBERS, getState } from './store.js';
import { ALL_UNITS } from './curriculum.js';
import { today, isLearned } from './srs.js';

export const SESSION = {           // per profile kind
  adult: { newPerDay: 8, maxReviews: 40, minutes: 15 },
  kid8: { newPerDay: 6, maxReviews: 25, minutes: 12 },
  kid6: { newPerDay: 4, maxReviews: 15, minutes: 8 },
};
const KID_BONUS = { adult: 1, kid8: 1.5, kid6: 2 };

export function unitProgress(profile, unit) {
  const seen = unit.items.filter(id => profile.cards[id]).length;
  const learned = unit.items.filter(id => isLearned(profile.cards[id])).length;
  return { seen, learned, total: unit.items.length, done: learned === unit.items.length };
}

// The unit a person is on: the first one not fully seen yet.
export function currentUnitIndex(profile) {
  const i = ALL_UNITS.findIndex(u => u.items.some(id => !profile.cards[id]));
  return i === -1 ? ALL_UNITS.length - 1 : i;
}

export function dayLog(profile, d = today()) {
  return profile.log[d] || (profile.log[d] = { reviews: 0, fresh: 0, speak: 0, trace: 0, done: false, ms: 0 });
}

function addDays(d, n) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return today(x); }
function weekStart(d = today()) { const x = new Date(d + 'T12:00:00'); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return today(x); }

// Family streak: a day counts when all four finished a session. One missed day per week is forgiven.
export function familyStreak() {
  const { profiles } = getState();
  const full = d => MEMBERS.every(m => profiles[m.id]?.log?.[d]?.done);
  let d = full(today()) ? today() : addDays(today(), -1);
  let streak = 0, freezeWeek = null, safety = 0;
  while (safety++ < 400) {
    if (full(d)) { streak++; d = addDays(d, -1); continue; }
    const wk = weekStart(d);
    if (freezeWeek !== wk && streak > 0 && full(addDays(d, -1))) { freezeWeek = wk; d = addDays(d, -1); continue; }
    break;
  }
  return { streak, todayDone: MEMBERS.filter(m => profiles[m.id]?.log?.[today()]?.done).map(m => m.id) };
}

export function weekStats() {
  const { profiles, family } = getState();
  const start = weekStart();
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const rows = MEMBERS.map(m => {
    const p = profiles[m.id];
    let reviews = 0, fresh = 0, quests = 0;
    for (const d of days) { const l = p.log?.[d]; if (l) { reviews += l.reviews; fresh += l.fresh; } }
    const since = new Date(start + 'T00:00:00').getTime();
    quests = MEMBERS.flatMap(o => profiles[o.id]?.confirms || []).filter(c => c.who === m.id && c.at >= since).length;
    const points = Math.round((reviews + 5 * fresh + 30 * quests) * KID_BONUS[m.kind]);
    return { ...m, reviews, fresh, quests, points };
  });
  const total = rows.reduce((s, r) => s + r.reviews + r.fresh, 0);
  return { rows: rows.sort((a, b) => b.points - a.points), total, goal: family.weekGoal || 300 };
}

// Quests: requested by the learner, confirmed by someone else (stored in the confirmer's own row).
export function questState(unitId, who) {
  const { profiles } = getState();
  const req = profiles[who]?.quests?.[unitId];
  const conf = MEMBERS.map(m => profiles[m.id]).flatMap(p => (p.confirms || []).map(c => ({ ...c, by: p.id })))
    .find(c => c.who === who && c.unit === unitId);
  return { requested: !!req, confirmed: !!conf, by: conf?.by };
}

export function pendingConfirmations(myId) {
  const { profiles } = getState();
  const out = [];
  for (const m of MEMBERS) {
    if (m.id === myId) continue;
    for (const [unit, q] of Object.entries(profiles[m.id]?.quests || {})) {
      if (!questState(unit, m.id).confirmed) out.push({ who: m.id, unit, at: q.at });
    }
  }
  return out;
}
