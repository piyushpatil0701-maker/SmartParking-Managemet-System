import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { addMinutes } from 'date-fns';
import { ClipboardList, Footprints, History, LogIn, LogOut, Search } from 'lucide-react';
import { useLive } from '../context/LiveDataContext';
import { useActiveUser } from '../context/ActiveUserContext';
import { useNow } from '../hooks/useNow';
import { bookingApi } from '../api/bookingApi';
import { errorMessage } from '../api/axiosClient';
import { CHECKIN_EARLY_MIN, STATUS_LABEL, effectiveStatus, minutesOver } from '../lib/status';
import { overstayPenalty } from '../lib/pricing';
import { fmtCountdown, fmtTime, fmtWindow, money, money2 } from '../lib/format';
import { ConfirmDialog, Empty, Skeleton, StatusBadge } from '../components/ui';
import ReceiptModal from '../components/desk/ReceiptModal';
import HistoryModal from '../components/desk/HistoryModal';
import ExtendModal from '../components/desk/ExtendModal';
import WalkInModal from '../components/desk/WalkInModal';

const norm = (s = '') => s.replace(/\s+/g, '').toLowerCase();

export default function Bookings() {
  const { user } = useActiveUser();
  const { bookings, slots, rules, refresh, loading } = useLive();
  const now = useNow(1000);
  const staff = user?.userType !== 'DRIVER';

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [history, setHistory] = useState(null);
  const [extend, setExtend] = useState(null);
  const [cancel, setCancel] = useState(null);
  const [walkIn, setWalkIn] = useState(false);

  const slotById = useMemo(() => new Map(slots.map((s) => [s.id, s])), [slots]);

  const rows = useMemo(() => {
    const key = norm(q);
    return bookings
      .filter((b) => staff || b.userId === user?.id)
      .map((b) => ({ b, st: effectiveStatus(b, now) }))
      .filter(({ b, st }) => statusFilter === 'all' || st === statusFilter)
      .filter(({ b }) => !key || [b.bookingCode, b.plateNumber, b.slotCode, b.userName].some((v) => norm(v).includes(key)))
      .sort((x, y) => new Date(y.b.startTime) - new Date(x.b.startTime));
  }, [bookings, now, q, statusFilter, staff, user]);

  async function run(id, fn, ok) {
    setBusyId(id);
    try {
      await fn();
      toast.success(ok);
      await refresh();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  const opensAt = (b) => addMinutes(new Date(b.startTime), -CHECKIN_EARLY_MIN);
  const checkIn = (b) => {
    if (now < opensAt(b)) return toast.error(`Check-in for ${b.bookingCode} opens at ${fmtTime(opensAt(b))}.`);
    return run(b.id, () => bookingApi.checkIn(b.id), `${b.plateNumber} checked in at ${b.slotCode}`);
  };
  const checkOut = (b) => run(b.id, () => bookingApi.checkOut(b.id), `${b.plateNumber} checked out`);

  function findByQuery(statuses, verb) {
    const key = norm(q);
    if (!key) {
      toast.error('Enter a booking code or plate first.');
      return null;
    }
    const hit = bookings
      .filter((b) => statuses.includes(b.status) && (norm(b.bookingCode) === key || norm(b.plateNumber) === key))
      .sort((a, c) => new Date(a.startTime) - new Date(c.startTime))[0];
    if (!hit) toast.error(`No booking to ${verb} for "${q.trim()}".`);
    return hit || null;
  }

  function cancelInfo(b) {
    const hoursAhead = (new Date(b.startTime) - now) / 3600000;
    const free = hoursAhead > 1;
    return { free, fee: free ? 0 : Number(b.quotedPrice || 0) * 0.2 };
  }

  function amount(b, st) {
    const slot = slotById.get(b.slotId);
    if (b.status === 'COMPLETED') {
      return (
        <>
          {money2(b.finalAmount ?? b.quotedPrice)}
          {Number(b.penaltyAmount) > 0 && <div className="fine">incl. {money2(b.penaltyAmount)} fine</div>}
        </>
      );
    }
    if (st === 'OVERSTAY') {
      const p = overstayPenalty({ rate: slot?.baseRatePerHour ?? 0, endTime: b.endTime, until: now, rules });
      return (
        <>
          {money2(b.quotedPrice)}
          <div className="fine">+ {money(p.penalty)} fine (est.)</div>
        </>
      );
    }
    if (st === 'CANCELLED' || st === 'NO_SHOW') return '—';
    return money2(b.quotedPrice);
  }

  function statusCell(b, st) {
    let sub = null;
    if (st === 'ACTIVE') {
      const left = new Date(b.endTime) - now;
      sub = <div className={`sub${left <= 10 * 60000 ? ' warn' : ''}`}>{fmtCountdown(left)} left</div>;
    } else if (st === 'OVERSTAY' && b.status !== 'COMPLETED') {
      sub = <div className="sub bad">+{minutesOver(b, now)} min</div>;
    } else if (st === 'RESERVED') {
      const until = new Date(b.startTime) - now;
      if (until > 0) sub = <div className="sub">starts in {fmtCountdown(until)}</div>;
    }
    return (
      <>
        <StatusBadge status={st} />
        {sub}
      </>
    );
  }

  if (loading) return <Skeleton rows={5} />;

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="toolbar">
          <div className="search">
            <Search size={16} aria-hidden="true" />
            <input
              className="input"
              placeholder={staff ? 'Enter booking code or plate' : 'Search your bookings'}
              aria-label="Search bookings"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          {staff && (
            <>
              <button type="button" className="btn btn-primary" onClick={() => { const b = findByQuery(['RESERVED'], 'check in'); if (b) checkIn(b); }}>
                <LogIn size={16} aria-hidden="true" /> Check-in
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => { const b = findByQuery(['ACTIVE', 'OVERSTAY'], 'check out'); if (b) checkOut(b); }}>
                <LogOut size={16} aria-hidden="true" /> Check-out
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setWalkIn(true)}>
                <Footprints size={16} aria-hidden="true" /> Walk-in
              </button>
            </>
          )}
          <div className="spacer" />
          <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {rows.length === 0 ? (
        <Empty icon={ClipboardList} title={bookings.length ? 'No bookings match' : 'No bookings yet'}>
          {bookings.length ? 'Clear the search or the status filter.' : 'Bookings show up here as soon as someone reserves a slot.'}
        </Empty>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Code</th><th>Slot</th><th>Vehicle</th>{staff && <th>Customer</th>}<th>Window</th><th>Status</th><th>Amount</th><th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ b, st }) => {
                const busy = busyId === b.id;
                return (
                  <tr key={b.id}>
                    <td data-label="Code"><strong>{b.bookingCode}</strong></td>
                    <td data-label="Slot">{b.slotCode}</td>
                    <td data-label="Vehicle">{b.plateNumber}</td>
                    {staff && <td data-label="Customer">{b.userName}</td>}
                    <td data-label="Window">{fmtWindow(b.startTime, b.endTime)}</td>
                    <td data-label="Status">{statusCell(b, st)}</td>
                    <td data-label="Amount" className="num">{amount(b, st)}</td>
                    <td className="actions">
                      {st === 'RESERVED' && (
                        <>
                          <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => checkIn(b)} title={now < opensAt(b) ? `Opens at ${fmtTime(opensAt(b))}` : undefined}>Check-in</button>
                          <button type="button" className="btn btn-sm btn-ghost" disabled={busy} onClick={() => setCancel(b)}>Cancel</button>
                        </>
                      )}
                      {st === 'NO_SHOW' && b.status === 'RESERVED' && (
                        <button type="button" className="btn btn-sm btn-ghost" disabled={busy} onClick={() => setCancel(b)}>Release slot</button>
                      )}
                      {st === 'ACTIVE' && (
                        <>
                          <button type="button" className="btn btn-sm btn-ghost" disabled={busy} onClick={() => checkOut(b)}>Check-out</button>
                          <button type="button" className="btn btn-sm btn-ghost" disabled={busy} onClick={() => setExtend(b)}>Extend</button>
                        </>
                      )}
                      {st === 'OVERSTAY' && b.status !== 'COMPLETED' && (
                        <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={() => checkOut(b)}>Check-out</button>
                      )}
                      {b.status === 'COMPLETED' && <button type="button" className="btn btn-sm btn-ghost" onClick={() => setReceipt(b)}>Receipt</button>}
                      <button type="button" className="icon-btn" aria-label={`History for ${b.bookingCode}`} onClick={() => setHistory(b)}><History size={16} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {receipt && <ReceiptModal booking={receipt} onClose={() => setReceipt(null)} />}
      {history && <HistoryModal booking={history} onClose={() => setHistory(null)} />}
      {extend && <ExtendModal booking={extend} onClose={() => setExtend(null)} onDone={() => { setExtend(null); refresh(); }} />}
      {walkIn && <WalkInModal onClose={() => setWalkIn(false)} onDone={() => { setWalkIn(false); refresh(); }} />}
      {cancel && (
        <ConfirmDialog
          title={`Cancel ${cancel.bookingCode}?`}
          confirmLabel="Cancel booking"
          danger
          busy={busyId === cancel.id}
          onClose={() => setCancel(null)}
          onConfirm={async () => {
            const b = cancel;
            setCancel(null);
            await run(b.id, () => bookingApi.cancel(b.id), `${b.bookingCode} cancelled`);
          }}
        >
          <p>{cancel.slotCode} · {fmtWindow(cancel.startTime, cancel.endTime)}</p>
          {cancelInfo(cancel).free ? (
            <p>Free cancellation: the booking starts more than an hour from now.</p>
          ) : (
            <p>This is less than an hour before the start, so the 20% cancellation fee ({money2(cancelInfo(cancel).fee)}) applies.</p>
          )}
        </ConfirmDialog>
      )}
    </div>
  );
}
