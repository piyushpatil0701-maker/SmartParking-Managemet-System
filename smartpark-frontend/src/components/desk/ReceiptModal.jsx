import { Printer } from 'lucide-react';
import { fmtDateTime, fmtWindow, money2 } from '../../lib/format';
import { Modal } from '../ui';

export default function ReceiptModal({ booking: b, onClose }) {
  const penalty = Number(b.penaltyAmount || 0);
  return (
    <Modal title={`Receipt ${b.bookingCode}`} onClose={onClose}>
      <div className="receipt receipt-print">
        <div className="receipt-head">
          <strong>SmartPark</strong>
          <span>{b.bookingCode}</span>
        </div>
        <dl className="kv">
          <dt>Slot</dt><dd>{b.slotCode}</dd>
          <dt>Vehicle</dt><dd>{b.plateNumber}</dd>
          <dt>Customer</dt><dd>{b.userName}</dd>
          <dt>Booked window</dt><dd>{fmtWindow(b.startTime, b.endTime)}</dd>
          <dt>Checked in</dt><dd>{fmtDateTime(b.checkedInAt)}</dd>
          <dt>Checked out</dt><dd>{fmtDateTime(b.checkedOutAt)}</dd>
        </dl>
        <table className="table">
          <tbody>
            <tr><td>Quoted price</td><td className="num">{money2(b.quotedPrice)}</td></tr>
            <tr><td>Overstay penalty</td><td className="num">{money2(penalty)}</td></tr>
            <tr className="total"><td>Total</td><td className="num">{money2(b.finalAmount ?? b.quotedPrice)}</td></tr>
          </tbody>
        </table>
        <p className="muted">Payment: {b.paymentStatus === 'PAID' ? 'Paid (simulated)' : (b.paymentStatus || 'Pending').toLowerCase()}</p>
      </div>
      <div className="modal-actions no-print">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Close</button>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" /> Print receipt
        </button>
      </div>
    </Modal>
  );
}
