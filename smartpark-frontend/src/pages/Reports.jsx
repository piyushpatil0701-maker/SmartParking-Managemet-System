import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { addDays, format } from 'date-fns';
import { Download } from 'lucide-react';
import { useLive } from '../context/LiveDataContext';
import { reportApi } from '../api/reportApi';
import { errorMessage } from '../api/axiosClient';
import { dailyRows, scope, toCsv } from '../lib/report';
import { download, fmtDuration, money, SLOT_TYPE_LABEL, SLOT_TYPES } from '../lib/format';
import { Empty, Skeleton } from '../components/ui';

export default function Reports() {
  const { slots, bookings, now, loading } = useLive();
  const [from, setFrom] = useState(format(addDays(new Date(), -13), 'yyyy-MM-dd'));
  const [to, setTo] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [level, setLevel] = useState('all');
  const [slotType, setSlotType] = useState('all');
  const [applied, setApplied] = useState({ from, to, level: 'all', slotType: 'all' });

  const levels = useMemo(() => [...new Set(slots.map((s) => s.level))].sort((a, b) => a - b), [slots]);

  const rows = useMemo(() => {
    const sc = scope(slots, bookings, applied);
    return dailyRows(sc.slots, sc.bookings, new Date(`${applied.from}T00:00`), new Date(`${applied.to}T00:00`), now);
  }, [slots, bookings, applied, now]);

  const totals = useMemo(
    () => ({
      bookings: rows.reduce((a, r) => a + r.bookings, 0),
      overstays: rows.reduce((a, r) => a + r.overstays, 0),
      revenue: rows.reduce((a, r) => a + r.revenue, 0),
    }),
    [rows]
  );

  const invalid = !from || !to || from > to;

  function exportCsv() {
    download(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }), `smartpark-report-${applied.from}_${applied.to}.csv`);
  }

  async function exportExcel() {
    try {
      const blob = await reportApi.export('xlsx', { from: applied.from, to: applied.to, level: applied.level, slotType: applied.slotType });
      download(blob, `smartpark-report-${applied.from}_${applied.to}.xlsx`);
    } catch (e) {
      const s = e.response?.status;
      toast.error(s === 404 || s === 405 || s === 500 ? 'Excel export needs GET /api/reports/export?format=xlsx in the backend. CSV works now.' : errorMessage(e));
    }
  }

  if (loading) return <Skeleton rows={5} />;

  return (
    <div className="stack-lg">
      <div className="card">
        <form
          className="toolbar"
          onSubmit={(e) => {
            e.preventDefault();
            if (!invalid) setApplied({ from, to, level, slotType });
          }}
        >
          <label className="inline-field">From <input className="input" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="inline-field">To <input className="input" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
          <select className="select" value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level">
            <option value="all">All levels</option>
            {levels.map((l) => <option key={l} value={l}>Level {l}</option>)}
          </select>
          <select className="select" value={slotType} onChange={(e) => setSlotType(e.target.value)} aria-label="Slot type">
            <option value="all">All slot types</option>
            {SLOT_TYPES.map((t) => <option key={t} value={t}>{SLOT_TYPE_LABEL[t]}</option>)}
          </select>
          <button className="btn btn-primary" disabled={invalid}>Apply</button>
          <div className="spacer" />
          <button type="button" className="btn btn-ghost" onClick={exportCsv} disabled={!rows.length}><Download size={16} aria-hidden="true" /> CSV</button>
          <button type="button" className="btn btn-primary" onClick={exportExcel} disabled={!rows.length}><Download size={16} aria-hidden="true" /> Excel</button>
        </form>
        {invalid && <p className="err">The start date must not be after the end date.</p>}
      </div>

      {rows.length === 0 ? (
        <Empty title="Nothing to report">Pick a date range that has bookings.</Empty>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th>Date</th><th className="num">Bookings</th><th className="num">Avg duration</th><th className="num">Occupancy</th><th className="num">Overstays</th><th className="num">Revenue</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.date.toISOString()}>
                  <td data-label="Date">{format(r.date, 'd MMM')}</td>
                  <td data-label="Bookings" className="num">{r.bookings}</td>
                  <td data-label="Avg duration" className="num">{r.bookings ? fmtDuration(r.avgMinutes) : '—'}</td>
                  <td data-label="Occupancy" className="num">{r.occupancy}%</td>
                  <td data-label="Overstays" className="num">{r.overstays}</td>
                  <td data-label="Revenue" className="num">{money(r.revenue)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="total"><td>Total</td><td className="num">{totals.bookings}</td><td /><td /><td className="num">{totals.overstays}</td><td className="num">{money(totals.revenue)}</td></tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
