import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { addHours } from 'date-fns';
import { useLive } from '../../context/LiveDataContext';
import { useActiveUser } from '../../context/ActiveUserContext';
import { bookingApi } from '../../api/bookingApi';
import { errorMessage } from '../../api/axiosClient';
import { quote, windowOccupancy } from '../../lib/pricing';
import { BLOCKING_STATUSES, overlaps } from '../../lib/status';
import { money, SLOT_TYPE_LABEL } from '../../lib/format';
import { Field, Modal } from '../ui';

export default function WalkInModal({ onClose, onDone }) {
  const { slots, bookings, vehicles, rules } = useLive();
  const { users } = useActiveUser();
  const [vehicleId, setVehicleId] = useState('');
  const [hours, setHours] = useState(1);
  const [slotId, setSlotId] = useState('');
  const [busy, setBusy] = useState(false);

  // The API only accepts a start time in the future, so a walk-in starts 2 minutes from now
  // and is checked in straight away.
  const start = useMemo(() => new Date(Date.now() + 2 * 60000), []);
  const end = addHours(start, hours);

  const free = useMemo(
    () =>
      slots
        .filter((s) => s.status === 'AVAILABLE')
        .filter((s) => !bookings.some((b) => b.slotId === s.id && BLOCKING_STATUSES.includes(b.status) && overlaps(b, start, end)))
        .sort((a, b) => a.code.localeCompare(b.code)),
    [slots, bookings, start, end]
  );

  const chosen = free.find((s) => String(s.id) === slotId);
  const q = chosen ? quote({ rate: chosen.baseRatePerHour, start, end, rules, occupancyPct: windowOccupancy(slots, bookings, start, end) }) : null;
  const ownerName = (id) => users.find((u) => u.id === id)?.fullName ?? '';

  async function submit() {
    const vehicle = vehicles.find((v) => String(v.id) === vehicleId);
    if (!vehicle || !chosen) return;
    setBusy(true);
    let created;
    try {
      created = await bookingApi.create({
        slotId: chosen.id,
        vehicleId: vehicle.id,
        userId: vehicle.ownerId,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      });
      await bookingApi.checkIn(created.id);
      toast.success(`${vehicle.plateNumber} checked in at ${chosen.code}`);
      onDone();
    } catch (e) {
      toast.error(created ? `Booked ${created.bookingCode}, but check-in failed: ${errorMessage(e)}` : errorMessage(e));
      if (created) onDone();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Walk-in" onClose={onClose}>
      <div className="stack">
        <Field label="Vehicle" hint={vehicles.length ? undefined : 'No vehicles registered yet. Add one on the Vehicles page.'}>
          <select className="select" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
            <option value="">Select a vehicle</option>
            {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plateNumber} · {ownerName(v.ownerId)}</option>)}
          </select>
        </Field>
        <div className="two">
          <Field label="Stay">
            <select className="select" value={hours} onChange={(e) => { setHours(Number(e.target.value)); setSlotId(''); }}>
              {[1, 2, 3, 4, 6, 8].map((h) => <option key={h} value={h}>{h} hour{h > 1 ? 's' : ''}</option>)}
            </select>
          </Field>
          <Field label="Slot" hint={`${free.length} free for this stay`}>
            <select className="select" value={slotId} onChange={(e) => setSlotId(e.target.value)}>
              <option value="">Select a slot</option>
              {free.map((s) => <option key={s.id} value={s.id}>{s.code} · {SLOT_TYPE_LABEL[s.slotType]}</option>)}
            </select>
          </Field>
        </div>
        {q && <p>Estimated price: <strong>{money(q.total)}</strong></p>}
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" disabled={busy || !vehicleId || !slotId} onClick={submit}>Book and check in</button>
      </div>
    </Modal>
  );
}
