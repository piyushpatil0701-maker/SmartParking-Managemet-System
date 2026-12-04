import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { addMinutes } from 'date-fns';
import { bookingApi } from '../../api/bookingApi';
import { errorMessage } from '../../api/axiosClient';
import { useLive } from '../../context/LiveDataContext';
import { BLOCKING_STATUSES } from '../../lib/status';
import { fmtTime } from '../../lib/format';
import { Modal } from '../ui';

const OPTIONS = [30, 60, 120];

export default function ExtendModal({ booking, onClose, onDone }) {
  const { bookings } = useLive();
  const [mins, setMins] = useState(60);
  const [busy, setBusy] = useState(false);
  const newEnd = addMinutes(new Date(booking.endTime), mins);

  // FR-3.5: only allowed if the next booking on the slot still fits.
  const blocker = useMemo(
    () =>
      bookings.find(
        (b) =>
          b.id !== booking.id &&
          b.slotId === booking.slotId &&
          BLOCKING_STATUSES.includes(b.status) &&
          new Date(b.startTime) < newEnd &&
          new Date(booking.endTime) < new Date(b.endTime)
      ),
    [bookings, booking, newEnd]
  );

  async function submit() {
    setBusy(true);
    try {
      await bookingApi.extend(booking.id, newEnd.toISOString());
      toast.success(`Extended to ${fmtTime(newEnd)}`);
      onDone();
    } catch (e) {
      const s = e.response?.status;
      toast.error(s === 404 || s === 405 ? 'The backend has no extend endpoint yet (PUT /api/bookings/{id}/extend).' : errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={`Extend ${booking.bookingCode}`} onClose={onClose}>
      <div className="stack">
        <p>{booking.slotCode} currently ends at <strong>{fmtTime(booking.endTime)}</strong>.</p>
        <div className="chips" role="radiogroup" aria-label="Extra time">
          {OPTIONS.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={mins === m} className={`slot-chip${mins === m ? ' on' : ''}`} onClick={() => setMins(m)}>
              + {m >= 60 ? `${m / 60}h` : `${m} min`}
            </button>
          ))}
        </div>
        <p>New end time: <strong>{fmtTime(newEnd)}</strong></p>
        {blocker && <p className="err" role="alert">{blocker.bookingCode} starts at {fmtTime(blocker.startTime)} on this slot, so it cannot be extended that far.</p>}
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" disabled={busy || !!blocker} onClick={submit}>Extend booking</button>
      </div>
    </Modal>
  );
}
