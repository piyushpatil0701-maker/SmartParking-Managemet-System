// Client-side mirror of PRD section 7.2:
//   price = baseRate x hours x occupancyMultiplier x peak x weekend   (rounded up to Rs 1)
//   penalty = ceil(extraHours) x baseRate x overstayMultiplier
//
// Rule conventions (the backend PricingRule has a single `threshold` field):
//   OCCUPANCY   threshold = lower bound in %. Rules 0 / 40 / 70 / 90 give the PRD bands
//               <40, 40-70, 70-90, >90. The highest threshold that is <= occupancy wins.
//   TIME_OF_DAY startHour <= hour < endHour (local time). If several match, the largest applies.
//   WEEKEND     applies when any part of the window falls on Sat/Sun.
//   overstayMultiplier is read from the first active rule that has it set.
import { BLOCKING_STATUSES } from './status';

const HOUR = 3600000;
export const DEFAULT_OVERSTAY_MULTIPLIER = 1.5;

export function overstayMultiplier(rules) {
  const r = rules.find((x) => x.active !== false && x.overstayMultiplier != null);
  return r ? Number(r.overstayMultiplier) : DEFAULT_OVERSTAY_MULTIPLIER;
}

// % of usable (non-blocked) slots that have a blocking booking overlapping the window
export function windowOccupancy(slots, bookings, start, end) {
  const usable = slots.filter((s) => s.status !== 'BLOCKED');
  if (!usable.length) return 0;
  const ids = new Set(usable.map((s) => s.id));
  const busy = new Set();
  const s0 = start.getTime();
  const e0 = end.getTime();
  for (const b of bookings) {
    if (!BLOCKING_STATUSES.includes(b.status) || !ids.has(b.slotId)) continue;
    if (new Date(b.startTime).getTime() < e0 && s0 < new Date(b.endTime).getTime()) busy.add(b.slotId);
  }
  return (busy.size / usable.length) * 100;
}

export function occupancyMultiplier(rules, pct) {
  const occ = rules
    .filter((r) => r.active && r.ruleType === 'OCCUPANCY' && r.threshold != null)
    .sort((a, b) => a.threshold - b.threshold);
  let match = null;
  for (const r of occ) if (pct >= r.threshold) match = r;
  return match ? { mult: Number(match.multiplier), rule: match } : { mult: 1, rule: null };
}

function touches(start, end, pred) {
  for (let t = start.getTime(); t < end.getTime(); t += 15 * 60000) {
    if (pred(new Date(t))) return true;
  }
  return false;
}

export function timeOfDayMultiplier(rules, start, end) {
  let best = null;
  for (const r of rules) {
    if (!r.active || r.ruleType !== 'TIME_OF_DAY' || r.startHour == null || r.endHour == null) continue;
    const hit = touches(start, end, (d) => {
      const h = d.getHours();
      return r.startHour <= r.endHour ? h >= r.startHour && h < r.endHour : h >= r.startHour || h < r.endHour;
    });
    if (hit && (!best || Number(r.multiplier) > best.mult)) best = { mult: Number(r.multiplier), rule: r };
  }
  return best || { mult: 1, rule: null };
}

export function weekendMultiplier(rules, start, end) {
  const r = rules.filter((x) => x.active && x.ruleType === 'WEEKEND').sort((a, b) => b.multiplier - a.multiplier)[0];
  if (!r) return { mult: 1, rule: null };
  const hit = touches(start, end, (d) => d.getDay() === 0 || d.getDay() === 6);
  return hit ? { mult: Number(r.multiplier), rule: r } : { mult: 1, rule: null };
}

export function quote({ rate, start, end, rules, occupancyPct }) {
  const hours = (end.getTime() - start.getTime()) / HOUR;
  const base = rate * hours;
  const occ = occupancyMultiplier(rules, occupancyPct);
  const peak = timeOfDayMultiplier(rules, start, end);
  const wk = weekendMultiplier(rules, start, end);
  const multiplier = occ.mult * peak.mult * wk.mult;
  return {
    hours,
    rate,
    base,
    occupancyPct,
    occupancyX: occ.mult,
    peakX: peak.mult,
    weekendX: wk.mult,
    multiplier,
    hourlyNow: Math.ceil(rate * multiplier - 1e-9),
    total: Math.ceil(base * multiplier - 1e-9),
    peakRule: peak.rule,
    weekendRule: wk.rule,
  };
}

export function overstayPenalty({ rate, endTime, until, rules }) {
  const extraMin = Math.max(0, (until.getTime() - new Date(endTime).getTime()) / 60000);
  const extraHours = Math.ceil(extraMin / 60);
  const multiplier = overstayMultiplier(rules);
  return { extraMin, extraHours, multiplier, penalty: Math.ceil(extraHours * rate * multiplier - 1e-9) };
}
