import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Ban, Pencil, Plus, Trash2, Unlock } from 'lucide-react';
import { useLive } from '../context/LiveDataContext';
import { slotApi } from '../api/slotApi';
import { errorMessage } from '../api/axiosClient';
import { liveSlotStatus } from '../lib/status';
import { money, SLOT_TYPE_LABEL, SLOT_TYPES } from '../lib/format';
import { ConfirmDialog, Empty, Field, Modal, Skeleton } from '../components/ui';

const STATE_TEXT = { FREE: 'Free', RESERVED: 'Reserved', OCCUPIED: 'Occupied', BLOCKED: 'Blocked' };

function SlotModal({ slot, onClose, onSaved }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: slot ?? { code: '', level: 1, zone: '', slotType: 'STANDARD', status: 'AVAILABLE', baseRatePerHour: 30 },
  });

  async function onSubmit(v) {
    const dto = {
      code: v.code.trim().toUpperCase(),
      level: Number(v.level),
      zone: v.zone.trim().toUpperCase() || null,
      slotType: v.slotType,
      status: v.status,
      baseRatePerHour: Number(v.baseRatePerHour),
    };
    try {
      if (slot) await slotApi.update(slot.id, dto);
      else await slotApi.create(dto);
      toast.success(slot ? `${dto.code} updated` : `${dto.code} added`);
      onSaved();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <Modal title={slot ? `Edit ${slot.code}` : 'Add slot'} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="two">
          <Field label="Slot code" hint="For example L3-B07" error={errors.code?.message}>
            <input className="input" {...register('code', { required: 'Enter a slot code' })} />
          </Field>
          <Field label="Zone"><input className="input" maxLength={3} {...register('zone')} /></Field>
        </div>
        <div className="three">
          <Field label="Level" error={errors.level?.message}>
            <input className="input" type="number" min="1" {...register('level', { required: 'Required', min: { value: 1, message: 'At least 1' } })} />
          </Field>
          <Field label="Type">
            <select className="select" {...register('slotType')}>{SLOT_TYPES.map((t) => <option key={t} value={t}>{SLOT_TYPE_LABEL[t]}</option>)}</select>
          </Field>
          <Field label="Status">
            <select className="select" {...register('status')}><option value="AVAILABLE">Available</option><option value="BLOCKED">Blocked</option></select>
          </Field>
        </div>
        <Field label="Base rate (₹ per hour)" error={errors.baseRatePerHour?.message}>
          <input className="input" type="number" step="any" {...register('baseRatePerHour', { required: 'Required', validate: (x) => Number(x) > 0 || 'Must be above 0' })} />
        </Field>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={isSubmitting}>Save slot</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Slots() {
  const { slots, bookings, now, refresh, loading } = useLive();
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('all');
  const [type, setType] = useState('all');
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const levels = useMemo(() => [...new Set(slots.map((s) => s.level))].sort((a, b) => a - b), [slots]);
  const rows = useMemo(
    () =>
      slots
        .filter((s) => (level === 'all' || String(s.level) === level) && (type === 'all' || s.slotType === type))
        .filter((s) => !q.trim() || s.code.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => a.code.localeCompare(b.code))
        .map((s) => ({ s, st: liveSlotStatus(s, bookings, now) })),
    [slots, bookings, now, q, level, type]
  );

  async function setBlocked(s, blocked) {
    try {
      await slotApi.setBlocked(s, blocked);
      toast.success(`${s.code} ${blocked ? 'blocked for maintenance' : 'is open for booking again'}`);
      await refresh();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function remove() {
    const s = deleting;
    try {
      await slotApi.remove(s.id);
      toast.success(`${s.code} deleted`);
      setDeleting(null);
      await refresh();
    } catch (e) {
      setDeleting(null);
      toast.error(`${errorMessage(e)} If this slot has bookings, block it instead of deleting it.`);
    }
  }

  if (loading) return <Skeleton rows={5} />;

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="toolbar">
          <input className="input" placeholder="Search slot code" aria-label="Search slot code" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="select" value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level">
            <option value="all">All levels</option>{levels.map((l) => <option key={l} value={l}>Level {l}</option>)}
          </select>
          <select className="select" value={type} onChange={(e) => setType(e.target.value)} aria-label="Slot type">
            <option value="all">All types</option>{SLOT_TYPES.map((t) => <option key={t} value={t}>{SLOT_TYPE_LABEL[t]}</option>)}
          </select>
          <div className="spacer" />
          <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" /> Add slot</button>
        </div>
      </div>
      {rows.length === 0 ? (
        <Empty title="No slots found">Add a slot, or change the filters.</Empty>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Code</th><th>Level</th><th>Zone</th><th>Type</th><th className="num">Rate</th><th>Now</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {rows.map(({ s, st }) => (
                <tr key={s.id}>
                  <td data-label="Code"><strong>{s.code}</strong></td>
                  <td data-label="Level">{s.level}</td>
                  <td data-label="Zone">{s.zone || '–'}</td>
                  <td data-label="Type">{SLOT_TYPE_LABEL[s.slotType]}</td>
                  <td data-label="Rate" className="num">{money(s.baseRatePerHour)}/h</td>
                  <td data-label="Now"><span className={`badge badge-slot-${st.toLowerCase()}`}>{STATE_TEXT[st]}</span></td>
                  <td className="actions">
                    <button type="button" className="icon-btn" aria-label={`Edit ${s.code}`} onClick={() => setEditing(s)}><Pencil size={16} /></button>
                    {s.status === 'BLOCKED' ? (
                      <button type="button" className="icon-btn" aria-label={`Unblock ${s.code}`} onClick={() => setBlocked(s, false)}><Unlock size={16} /></button>
                    ) : (
                      <button type="button" className="icon-btn" aria-label={`Block ${s.code}`} onClick={() => setBlocked(s, true)}><Ban size={16} /></button>
                    )}
                    <button type="button" className="icon-btn" aria-label={`Delete ${s.code}`} onClick={() => setDeleting(s)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(adding || editing) && <SlotModal slot={editing} onClose={() => { setAdding(false); setEditing(null); }} onSaved={() => { setAdding(false); setEditing(null); refresh(); }} />}
      {deleting && (
        <ConfirmDialog title={`Delete ${deleting.code}?`} confirmLabel="Delete slot" danger onClose={() => setDeleting(null)} onConfirm={remove}>
          <p>This removes the slot permanently. To take a slot out of service temporarily, use Block instead.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
