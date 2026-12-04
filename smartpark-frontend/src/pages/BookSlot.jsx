import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { addDays, addHours, format } from 'date-fns';
import { AlertTriangle, Bike, CheckCircle2, Accessibility, Search, Zap } from 'lucide-react';
import { useLive } from '../context/LiveDataContext';
import { useActiveUser } from '../context/ActiveUserContext';
import { bookingApi } from '../api/bookingApi';
import { errorMessage } from '../api/axiosClient';
import { quote, windowOccupancy } from '../lib/pricing';
import { BLOCKING_STATUSES, overlaps } from '../lib/status';
import { fmtDuration, fmtWindow, money, money2, SLOT_TYPE_LABEL, SLOT_TYPES } from '../lib/format';
import { Empty, Field } from '../components/ui';

const TYPE_ICON = { EV: Zap, DISABLED: Accessibility, BIKE: Bike };

function defaults() {
  const n = new Date();
  const mins = Math.ceil((n.getHours() * 60 + n.getMinutes() + 1) / 30) * 30;
  const start = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 0, mins);
  const end = addHours(start, 2);
  return { date: format(start, 'yyyy-MM-dd'), from: format(start, 'HH:mm'), to: format(end, 'HH:mm') };
}

// A "to" time at or before "from" means the stay runs past midnight into the next day.
function parseWindow({ date, from, to }) {
  const start = new Date(`${date}T${from}`);
  let end = new Date(`${date}T${to}`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return { error: 'Enter a valid date and time.' };
  if (end <= start) end = addDays(end, 1);
  const mins = (end - start) / 60000;
  if (start.getTime() <= Date.now()) return { error: 'Start time must be in the future.' };
  if (mins < 30) return { error: 'The minimum booking is 30 minutes.' };
  if (mins > 24 * 60) return { error: 'The maximum booking is 24 hours.' };
  return { start, end, mins };
}

function Timeline({ start, end, others }) {
  const from = start.getTime() - 2 * 3600000;
  const span = end.getTime() + 2 * 3600000 - from;
  const pos = (s, e) => {
    const l = Math.max(0, ((s - from) / span) * 100);
    const r = Math.min(100, ((e - from) / span) * 100);
    return { left: `${l}%`, width: `${Math.max(0, r - l)}%` };
  };
  return (
    <div>
      <div className="timeline" role="img" aria-label="Your window against other bookings on this slot">
        {others.map((b) => (
          <span key={b.id} className="seg seg-other" style={pos(new Date(b.startTime).getTime(), new Date(b.endTime).getTime())} />
        ))}
        <span className="seg seg-mine" style={pos(start.getTime(), end.getTime())} />
      </div>
      <div className="timeline-axis">
        <span>{format(new Date(from), 'HH:mm')}</span>
        <span>{format(new Date(from + span), 'HH:mm')}</span>
      </div>
      <p className="hint">Orange is your window, yellow is other bookings on this slot.</p>
    </div>
  );
}

export default function BookSlot() {
  const { slots, bookings, rules, vehicles, refresh, loading } = useLive();
  const { user, users } = useActiveUser();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const presetSlot = Number(params.get('slot')) || null;

  const myVehicles = useMemo(
    () => (user?.userType === 'DRIVER' ? vehicles.filter((v) => v.ownerId === user.id) : vehicles),
    [vehicles, user]
  );
  const ownerName = (id) => users.find((u) => u.id === id)?.fullName ?? '';

  const { register, handleSubmit, watch, setValue, getValues } = useForm({
    defaultValues: { ...defaults(), vehicleId: '', slotType: 'all', level: 'all', maxPrice: '' },
  });
  const [criteria, setCriteria] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [windowError, setWindowError] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);
  const presetDone = useRef(false);

  useEffect(() => {
    if (!myVehicles.length) return;
    const cur = Number(getValues('vehicleId'));
    if (!myVehicles.some((v) => v.id === cur)) setValue('vehicleId', String(myVehicles[0].id));
  }, [myVehicles, getValues, setValue]);

  const levels = useMemo(() => [...new Set(slots.map((s) => s.level))].sort((a, b) => a - b), [slots]);
  const w = watch(['date', 'from', 'to']);
  const preview = parseWindow({ date: w[0], from: w[1], to: w[2] });

  function search(values, preselect = null) {
    const win = parseWindow(values);
    if (win.error) {
      setWindowError(win.error);
      return;
    }
    setWindowError('');
    setDone(null);
    setCriteria({ ...values, vehicleId: Number(values.vehicleId), start: win.start, end: win.end });
    setSelectedId(preselect);
  }

  // Arriving from the live map with ?slot=ID: search the default window and preselect that slot.
  useEffect(() => {
    if (presetDone.current || !presetSlot || !slots.length || !myVehicles.length) return;
    const cur = Number(getValues('vehicleId'));
    if (!myVehicles.some((v) => v.id === cur)) return;
    presetDone.current = true;
    search(getValues(), presetSlot);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetSlot, slots, myVehicles]);

  const results = useMemo(() => {
    if (!criteria) return [];
    const { start, end } = criteria;
    const occ = windowOccupancy(slots, bookings, start, end);
    return slots
      .filter((s) => s.status === 'AVAILABLE')
      .filter((s) => criteria.slotType === 'all' || s.slotType === criteria.slotType)
      .filter((s) => criteria.level === 'all' || String(s.level) === String(criteria.level))
      .filter((s) => !bookings.some((b) => b.slotId === s.id && BLOCKING_STATUSES.includes(b.status) && overlaps(b, start, end)))
      .map((s) => ({ slot: s, quote: quote({ rate: s.baseRatePerHour, start, end, rules, occupancyPct: occ }) }))
      .filter((r) => !criteria.maxPrice || r.quote.total <= Number(criteria.maxPrice))
      .sort((a, b) => a.quote.total - b.quote.total || a.slot.code.localeCompare(b.slot.code));
  }, [criteria, slots, bookings, rules]);

  const selected = results.find((r) => r.slot.id === selectedId) || null;

  // If someone else takes the selected slot, the live list drops it: say so and let the person pick another.
  useEffect(() => {
    if (selectedId && criteria && !loading && !results.some((r) => r.slot.id === selectedId)) {
      toast('That slot was just taken. Pick another one from the list.', { icon: '⚠️' });
      setSelectedId(null);
    }
  }, [results, selectedId, criteria, loading]);

  const vehicleConflict = useMemo(
    () =>
      criteria
        ? bookings.find((b) => b.vehicleId === criteria.vehicleId && BLOCKING_STATUSES.includes(b.status) && overlaps(b, criteria.start, criteria.end))
        : null,
    [criteria, bookings]
  );

  const others = useMemo(
    () =>
      selected && criteria
        ? bookings.filter((b) => b.slotId === selected.slot.id && BLOCKING_STATUSES.includes(b.status))
        : [],
    [selected, criteria, bookings]
  );

  async function confirm() {
    const vehicle = vehicles.find((v) => v.id === criteria.vehicleId);
    if (!vehicle || !selected) return;
    setSaving(true);
    try {
      // The backend requires the vehicle to belong to userId, so the booking is made for the vehicle's owner.
      const res = await bookingApi.create({
        slotId: selected.slot.id,
        vehicleId: vehicle.id,
        userId: vehicle.ownerId,
        startTime: criteria.start.toISOString(),
        endTime: criteria.end.toISOString(),
      });
      setDone({ booking: res, quote: selected.quote });
      setCriteria(null);
      setSelectedId(null);
      refresh();
    } catch (e) {
      const msg = errorMessage(e);
      toast.error(/already booked|conflict/i.test(msg) || e.response?.status === 409 ? 'Slot just got booked. Here are the alternatives.' : msg);
      refresh();
    } finally {
      setSaving(false);
    }
  }

  if (!loading && !myVehicles.length) {
    return (
      <Empty title="Register a vehicle first">
        A booking is tied to a vehicle. <Link to="/vehicles">Add a vehicle</Link>, then come back here.
      </Empty>
    );
  }

  if (done) {
    const b = done.booking;
    const serverPrice = Number(b.quotedPrice);
    const mismatch = Math.abs(serverPrice - done.quote.total) > 1;
    return (
      <div className="card done-card">
        <CheckCircle2 size={32} className="ok-icon" aria-hidden="true" />
        <h2>Booked {b.slotCode}</h2>
        <p className="big-code">{b.bookingCode}</p>
        <p>{b.plateNumber} · {fmtWindow(b.startTime, b.endTime)}</p>
        <p>Saved price: <strong>{money2(b.quotedPrice)}</strong></p>
        {mismatch && (
          <div className="banner banner-warn">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>
              The quote was {money(done.quote.total)} but the backend saved {money2(b.quotedPrice)}. It does not apply dynamic pricing yet.
              See the backend fixes (PricingService).
            </span>
          </div>
        )}
        <p className="muted">Show this code to the gate attendant when you arrive.</p>
        <div className="row-gap">
          <button type="button" className="btn btn-primary" onClick={() => navigate('/bookings')}>View my bookings</button>
          <button type="button" className="btn btn-ghost" onClick={() => setDone(null)}>Book another</button>
        </div>
      </div>
    );
  }

  return (
    <div className="book-grid">
      <div className="card stack">
        <h2>1. When and what</h2>
        <form className="stack" onSubmit={handleSubmit((v) => search(v))} noValidate>
          <div className="three">
            <Field label="Date"><input className="input" type="date" {...register('date', { required: true })} /></Field>
            <Field label="From"><input className="input" type="time" {...register('from', { required: true })} /></Field>
            <Field label="To"><input className="input" type="time" {...register('to', { required: true })} /></Field>
          </div>
          <p className={`hint${preview.error ? ' err' : ''}`}>
            {preview.error ? preview.error : `${fmtDuration(preview.mins)}${new Date(`${w[0]}T${w[2]}`) <= new Date(`${w[0]}T${w[1]}`) ? ' · ends the next day' : ''}`}
          </p>
          <Field label="Vehicle">
            <select className="select" {...register('vehicleId', { required: true })}>
              {myVehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.plateNumber} ({v.vehicleType}){user?.userType !== 'DRIVER' ? ` · ${ownerName(v.ownerId)}` : ''}
                </option>
              ))}
            </select>
          </Field>
          <div className="three">
            <Field label="Slot type">
              <select className="select" {...register('slotType')}>
                <option value="all">Any</option>
                {SLOT_TYPES.map((t) => <option key={t} value={t}>{SLOT_TYPE_LABEL[t]}</option>)}
              </select>
            </Field>
            <Field label="Level">
              <select className="select" {...register('level')}>
                <option value="all">Any</option>
                {levels.map((l) => <option key={l} value={l}>Level {l}</option>)}
              </select>
            </Field>
            <Field label="Max price (₹)">
              <input className="input" type="number" min="0" inputMode="numeric" placeholder="No limit" {...register('maxPrice')} />
            </Field>
          </div>
          {windowError && <p className="err" role="alert">{windowError}</p>}
          <button className="btn btn-primary" type="submit"><Search size={16} aria-hidden="true" /> Find slots</button>
        </form>

        {criteria && (
          <div className="stack">
            <h3>{results.length ? `${results.length} slots free for ${fmtWindow(criteria.start, criteria.end)}` : 'No slots free'}</h3>
            {results.length === 0 && <p className="muted">Nothing is free in that window. Try another time, a different level or a higher max price.</p>}
            <div className="chips" role="listbox" aria-label="Available slots">
              {results.map(({ slot, quote: q }) => {
                const Icon = TYPE_ICON[slot.slotType];
                return (
                  <button
                    type="button"
                    key={slot.id}
                    role="option"
                    aria-selected={slot.id === selectedId}
                    className={`slot-chip${slot.slotType === 'EV' ? ' ev' : ''}${slot.id === selectedId ? ' on' : ''}`}
                    onClick={() => setSelectedId(slot.id)}
                  >
                    <span>{slot.code}{Icon && <Icon size={12} aria-hidden="true" />}</span>
                    <small>{money(q.total)}</small>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="card stack">
        <h2>2. Price quote{selected ? ` · ${selected.slot.code}` : ''}</h2>
        {!selected && <p className="muted">Pick a slot to see the price breakdown before you confirm.</p>}
        {selected && (
          <>
            <table className="table quote-table">
              <tbody>
                <tr><td>Base rate</td><td>{money(selected.quote.rate)}/h × {Number(selected.quote.hours.toFixed(2))}h</td><td className="num">{money2(selected.quote.base)}</td></tr>
                <tr><td>Occupancy {Math.round(selected.quote.occupancyPct)}%</td><td>× {selected.quote.occupancyX}</td><td /></tr>
                {selected.quote.peakX !== 1 && <tr><td>Peak hours</td><td>× {selected.quote.peakX}</td><td /></tr>}
                {selected.quote.weekendX !== 1 && <tr><td>Weekend</td><td>× {selected.quote.weekendX}</td><td /></tr>}
                <tr className="total"><td colSpan="2">Total (rounded up)</td><td className="num">{money(selected.quote.total)}</td></tr>
              </tbody>
            </table>
            <Timeline start={criteria.start} end={criteria.end} others={others} />
            {vehicleConflict && (
              <div className="banner banner-warn" role="alert">
                <AlertTriangle size={16} aria-hidden="true" />
                <span>This vehicle already has booking {vehicleConflict.bookingCode} in that window. A vehicle cannot hold two overlapping bookings.</span>
              </div>
            )}
            <button type="button" className="btn btn-primary" disabled={saving || !!vehicleConflict} onClick={confirm}>
              {saving ? 'Booking…' : 'Confirm booking'}
            </button>
            <p className="hint">Prices are frozen when you book. Later rule changes only affect new quotes.</p>
          </>
        )}
      </div>
    </div>
  );
}
