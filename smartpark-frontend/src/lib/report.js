import { addDays, format, isSameDay, startOfDay } from 'date-fns';
import { effectiveStatus } from './status';

const MIN = 60000;
const counted = (b, now) => {
  const st = effectiveStatus(b, now);
  return st !== 'CANCELLED' && st !== 'NO_SHOW';
};

export function scope(slots, bookings, { level = 'all', slotType = 'all' } = {}) {
  const sl = slots.filter(
    (s) => (level === 'all' || String(s.level) === String(level)) && (slotType === 'all' || s.slotType === slotType)
  );
  const ids = new Set(sl.map((s) => s.id));
  return { slots: sl, bookings: bookings.filter((b) => ids.has(b.slotId)) };
}

// % of usable slots in use for each hour of the day
export function hourlyOccupancy(slots, bookings, day, now = new Date()) {
  const usable = slots.filter((s) => s.status !== 'BLOCKED');
  const ids = new Set(usable.map((s) => s.id));
  const rel = bookings.filter((b) => counted(b, now) && ids.has(b.slotId));
  const base = startOfDay(day).getTime();
  return Array.from({ length: 24 }, (_, h) => {
    const hs = base + h * 60 * MIN;
    const he = hs + 60 * MIN;
    const busy = new Set();
    for (const b of rel) {
      if (new Date(b.startTime).getTime() < he && hs < new Date(b.endTime).getTime()) busy.add(b.slotId);
    }
    return { hour: h, label: String(h).padStart(2, '0'), value: usable.length ? Math.round((busy.size / usable.length) * 100) : 0 };
  });
}

export function dailyRows(slots, bookings, from, to, now = new Date()) {
  const rows = [];
  const last = startOfDay(to);
  let n = 0;
  for (let d = startOfDay(from); d <= last && n < 92; d = addDays(d, 1), n += 1) {
    const dayB = bookings.filter((b) => isSameDay(new Date(b.startTime), d) && b.status !== 'CANCELLED');
    const durations = dayB.map((b) => (new Date(b.endTime) - new Date(b.startTime)) / MIN);
    const hours = hourlyOccupancy(slots, bookings, d, now);
    const revenue = bookings
      .filter((b) => b.status === 'COMPLETED' && b.checkedOutAt && isSameDay(new Date(b.checkedOutAt), d))
      .reduce((sum, b) => sum + Number(b.finalAmount ?? b.quotedPrice ?? 0), 0);
    rows.push({
      date: d,
      bookings: dayB.length,
      avgMinutes: durations.length ? durations.reduce((a, c) => a + c, 0) / durations.length : 0,
      occupancy: Math.round(hours.reduce((a, c) => a + c.value, 0) / 24),
      overstays: dayB.filter((b) => effectiveStatus(b, now) === 'OVERSTAY' || Number(b.penaltyAmount) > 0).length,
      noShows: dayB.filter((b) => effectiveStatus(b, now) === 'NO_SHOW').length,
      revenue,
    });
  }
  return rows;
}

export function toCsv(rows) {
  const head = ['Date', 'Bookings', 'Avg duration (min)', 'Occupancy %', 'Overstays', 'No-shows', 'Revenue (INR)'];
  const lines = rows.map((r) =>
    [format(r.date, 'yyyy-MM-dd'), r.bookings, Math.round(r.avgMinutes), r.occupancy, r.overstays, r.noShows, r.revenue].join(',')
  );
  return [head.join(','), ...lines].join('\n');
}
