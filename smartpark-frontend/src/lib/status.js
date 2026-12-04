// Booking statuses the backend stores: RESERVED, ACTIVE, OVERSTAY, COMPLETED, CANCELLED, NO_SHOW.
// The PRD says a scheduler flips ACTIVE -> OVERSTAY and RESERVED -> NO_SHOW. Until the backend has
// that job, the UI derives the same result from the clock ("effective status") so the screens
// behave as the PRD describes. Once the scheduler exists, raw and effective status will agree.

export const BLOCKING_STATUSES = ['RESERVED', 'ACTIVE', 'OVERSTAY'];
export const CHECKIN_EARLY_MIN = 15;
export const NO_SHOW_AFTER_MIN = 15;
const MIN = 60000;

export const STATUS_LABEL = {
  RESERVED: 'Reserved',
  ACTIVE: 'Active',
  OVERSTAY: 'Overstay',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No-show',
};

export function effectiveStatus(b, now = new Date()) {
  const t = now.getTime();
  if (b.status === 'ACTIVE' && t > new Date(b.endTime).getTime()) return 'OVERSTAY';
  if (b.status === 'RESERVED' && t > new Date(b.startTime).getTime() + NO_SHOW_AFTER_MIN * MIN) return 'NO_SHOW';
  return b.status;
}

export function overlaps(b, start, end) {
  return new Date(b.startTime).getTime() < end.getTime() && start.getTime() < new Date(b.endTime).getTime();
}

// FREE | RESERVED | OCCUPIED | BLOCKED for the given moment (FR-1.4)
export function liveSlotStatus(slot, bookings, now = new Date()) {
  if (slot.status === 'BLOCKED') return 'BLOCKED';
  const t = now.getTime();
  let reserved = false;
  for (const b of bookings) {
    if (b.slotId !== slot.id) continue;
    const st = effectiveStatus(b, now);
    if (st === 'ACTIVE' || st === 'OVERSTAY') return 'OCCUPIED';
    if (st === 'RESERVED') {
      const from = new Date(b.startTime).getTime() - CHECKIN_EARLY_MIN * MIN;
      const to = new Date(b.endTime).getTime();
      if (t >= from && t < to) reserved = true;
    }
  }
  return reserved ? 'RESERVED' : 'FREE';
}

export function minutesOver(b, now) {
  return Math.max(0, Math.floor((now.getTime() - new Date(b.endTime).getTime()) / MIN));
}
