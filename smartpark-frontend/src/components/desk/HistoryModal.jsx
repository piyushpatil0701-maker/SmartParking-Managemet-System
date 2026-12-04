import { useEffect, useState } from 'react';
import { eventApi } from '../../api/eventApi';
import { errorMessage } from '../../api/axiosClient';
import { fmtDateTime } from '../../lib/format';
import { Modal, Skeleton } from '../ui';

const LABEL = {
  BOOKING_CREATED: 'Booked',
  BOOKING_CANCELLED: 'Cancelled',
  CHECKED_IN: 'Checked in',
  CHECKED_OUT: 'Checked out',
  OVERSTAY: 'Overstay flagged',
};

export default function HistoryModal({ booking, onClose }) {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    eventApi
      .byBooking(booking.id)
      .then((list) => setEvents([...list].reverse()))
      .catch((e) => setError(errorMessage(e)));
  }, [booking.id]);

  return (
    <Modal title={`History ${booking.bookingCode}`} onClose={onClose}>
      {error && <p className="err">{error}</p>}
      {!events && !error && <Skeleton rows={3} />}
      {events && events.length === 0 && <p className="muted">No events recorded for this booking.</p>}
      {events && (
        <ol className="history">
          {events.map((e) => (
            <li key={e.id}>
              <strong>{LABEL[e.event] ?? e.event}</strong>
              <span className="muted"> · {fmtDateTime(e.createdAt)} · {e.actorName ?? 'System'}</span>
              {e.details && <div>{e.details}</div>}
            </li>
          ))}
        </ol>
      )}
    </Modal>
  );
}
