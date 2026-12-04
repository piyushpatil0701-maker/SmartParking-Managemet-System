import { useMemo } from 'react';
import { addDays, format, isSameDay, startOfDay } from 'date-fns';
import { useLive } from '../context/LiveDataContext';
import { dailyRows, hourlyOccupancy } from '../lib/report';
import { effectiveStatus } from '../lib/status';
import { money, SLOT_TYPE_LABEL } from '../lib/format';
import { Skeleton, StatCard } from '../components/ui';
import HourlyHeat from '../components/charts/HourlyHeat';
import RevenueBars from '../components/charts/RevenueBars';
import TypeSplit from '../components/charts/TypeSplit';

export default function Dashboard() {
  const { slots, bookings, now, loading } = useLive();

  const model = useMemo(() => {
    const today = startOfDay(now);
    const week = dailyRows(slots, bookings, addDays(today, -6), today, now);
    const t = week[week.length - 1];
    const slotById = new Map(slots.map((s) => [s.id, s]));
    const split = new Map();
    bookings
      .filter((b) => b.status !== 'CANCELLED' && new Date(b.startTime) >= addDays(today, -6) && effectiveStatus(b, now) !== 'NO_SHOW')
      .forEach((b) => {
        const type = SLOT_TYPE_LABEL[slotById.get(b.slotId)?.slotType] ?? 'Other';
        split.set(type, (split.get(type) || 0) + 1);
      });
    return {
      today: t,
      hourly: hourlyOccupancy(slots, bookings, today, now),
      revenue: week.map((r) => ({ label: format(r.date, 'EEE'), revenue: r.revenue })),
      split: [...split.entries()].map(([name, value]) => ({ name, value })),
      activeNow: bookings.filter((b) => isSameDay(new Date(b.startTime), today) || ['ACTIVE', 'OVERSTAY'].includes(b.status)).length,
    };
  }, [slots, bookings, now]);

  if (loading) return <Skeleton rows={5} />;
  const t = model.today;
  const noShowRate = t.bookings ? Math.round((t.noShows / t.bookings) * 100) : 0;

  return (
    <div className="stack-lg">
      <div className="grid-stats five">
        <StatCard tone="orange" value={money(t.revenue)} label="Revenue today" />
        <StatCard tone="blue" value={t.bookings} label="Bookings today" />
        <StatCard tone="green" value={`${t.occupancy}%`} label="Avg occupancy" />
        <StatCard tone="red" value={t.overstays} label="Overstays" />
        <StatCard tone="purple" value={`${noShowRate}%`} label="No-show rate" />
      </div>
      <div className="grid-charts">
        <div className="card"><h2>Occupancy by hour</h2><HourlyHeat data={model.hourly} /></div>
        <div className="card"><h2>Revenue, last 7 days</h2><RevenueBars data={model.revenue} /></div>
        <div className="card"><h2>Bookings by slot type</h2><TypeSplit data={model.split} /></div>
      </div>
      <p className="hint">Revenue counts completed bookings by checkout day. Occupancy is the share of usable slots in use, averaged over 24 hours.</p>
    </div>
  );
}
