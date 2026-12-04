import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addHours } from 'date-fns';
import { ParkingSquare } from 'lucide-react';
import { useLive } from '../context/LiveDataContext';
import { useActiveUser } from '../context/ActiveUserContext';
import { effectiveStatus, liveSlotStatus } from '../lib/status';
import { quote } from '../lib/pricing';
import { fmtWindow, money, SLOT_TYPE_LABEL, SLOT_TYPES } from '../lib/format';
import SlotGrid from '../components/map/SlotGrid';
import { Empty, Skeleton, StatCard } from '../components/ui';

const STATE_LABEL = { FREE: 'Free now', RESERVED: 'Reserved', OCCUPIED: 'Occupied', BLOCKED: 'Blocked for maintenance' };

export default function LiveMap() {
  const { slots, bookings, rules, now, loading } = useLive();
  const { user } = useActiveUser();
  const navigate = useNavigate();
  const [level, setLevel] = useState('all');
  const [type, setType] = useState('all');
  const [selectedId, setSelectedId] = useState(null);

  const liveById = useMemo(() => new Map(slots.map((s) => [s.id, liveSlotStatus(s, bookings, now)])), [slots, bookings, now]);
  const levels = useMemo(() => [...new Set(slots.map((s) => s.level))].sort((a, b) => a - b), [slots]);
  const visible = useMemo(
    () => slots.filter((s) => (level === 'all' || String(s.level) === level) && (type === 'all' || s.slotType === type)),
    [slots, level, type]
  );

  const counts = useMemo(() => {
    const c = { FREE: 0, RESERVED: 0, OCCUPIED: 0, BLOCKED: 0 };
    visible.forEach((s) => { c[liveById.get(s.id) || 'FREE'] += 1; });
    return c;
  }, [visible, liveById]);

  // Lot-wide occupancy drives the price multiplier shown to drivers.
  const lotOccupancy = useMemo(() => {
    const all = { used: 0, usable: 0 };
    slots.forEach((s) => {
      const st = liveById.get(s.id);
      if (st === 'BLOCKED') return;
      all.usable += 1;
      if (st === 'RESERVED' || st === 'OCCUPIED') all.used += 1;
    });
    return all.usable ? (all.used / all.usable) * 100 : 0;
  }, [slots, liveById]);

  const nowQuote = useMemo(
    () => quote({ rate: 1, start: now, end: addHours(now, 1), rules, occupancyPct: lotOccupancy }),
    [now, rules, lotOccupancy]
  );

  const selected = slots.find((s) => s.id === selectedId) || null;
  const selectedState = selected ? liveById.get(selected.id) : null;
  const upcoming = useMemo(
    () =>
      selected
        ? bookings
            .filter((b) => b.slotId === selected.id && ['RESERVED', 'ACTIVE', 'OVERSTAY'].includes(effectiveStatus(b, now)))
            .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
            .slice(0, 4)
        : [],
    [selected, bookings, now]
  );

  if (loading) return <Skeleton rows={6} />;
  if (!slots.length) {
    return (
      <Empty icon={ParkingSquare} title="No parking slots yet">
        Load the demo data to create 60 slots, or add slots from the Slots page.
        <br />
        <button type="button" className="btn btn-primary mt" onClick={() => navigate('/setup')}>Set up demo data</button>
      </Empty>
    );
  }

  return (
    <div className="stack-lg">
      <div className="grid-stats">
        <StatCard tone="green" value={counts.FREE} label="Free" />
        <StatCard tone="amber" value={counts.RESERVED} label="Reserved" />
        <StatCard tone="red" value={counts.OCCUPIED} label="Occupied" />
        <StatCard
          tone="orange"
          value={`${Math.round(lotOccupancy)}%`}
          label="Lot occupancy"
          note={<span className="chip chip-orange">×{nowQuote.multiplier.toFixed(2).replace(/\.?0+$/, '')} price now</span>}
        />
      </div>

      <div className="card">
        <div className="toolbar">
          <ul className="legend" aria-label="Slot colours">
            <li><i className="dot s-free" />Free</li>
            <li><i className="dot s-reserved" />Reserved</li>
            <li><i className="dot s-occupied" />Occupied</li>
            <li><i className="dot s-ev" />EV (free)</li>
            <li><i className="dot s-blocked" />Blocked</li>
          </ul>
          <div className="spacer" />
          <select className="select" value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level">
            <option value="all">All levels</option>
            {levels.map((l) => <option key={l} value={l}>Level {l}</option>)}
          </select>
          <select className="select" value={type} onChange={(e) => setType(e.target.value)} aria-label="Slot type">
            <option value="all">All types</option>
            {SLOT_TYPES.map((t) => <option key={t} value={t}>{SLOT_TYPE_LABEL[t]}</option>)}
          </select>
        </div>
        {visible.length ? (
          <SlotGrid slots={visible} liveById={liveById} selectedId={selectedId} onSelect={(s) => setSelectedId(s.id === selectedId ? null : s.id)} />
        ) : (
          <Empty title="No slots match these filters">Try another level or slot type.</Empty>
        )}
      </div>

      {selected && (
        <div className="card slot-panel" aria-live="polite">
          <div className="slot-panel-main">
            <h2>{selected.code} · {SLOT_TYPE_LABEL[selected.slotType]}</h2>
            <p className="muted">
              {STATE_LABEL[selectedState]} · {money(selected.baseRatePerHour)}/h base ·{' '}
              <span className="chip chip-orange">{money(Math.ceil(selected.baseRatePerHour * nowQuote.multiplier - 1e-9))}/h now</span>
            </p>
            {upcoming.length > 0 && (
              <ul className="plain-list">
                {upcoming.map((b) => (
                  <li key={b.id}>
                    {fmtWindow(b.startTime, b.endTime)} · {b.status === 'RESERVED' ? 'reserved' : 'in use'}
                    {user?.userType !== 'DRIVER' && <span className="muted"> · {b.plateNumber}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn-primary" disabled={selectedState === 'BLOCKED'} onClick={() => navigate(`/book?slot=${selected.id}`)}>
            Book this slot
          </button>
        </div>
      )}
    </div>
  );
}
