import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { addHours, format } from 'date-fns';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useLive } from '../context/LiveDataContext';
import { pricingApi } from '../api/pricingApi';
import { errorMessage } from '../api/axiosClient';
import { overstayMultiplier, quote } from '../lib/pricing';
import { hourLabel, money, money2 } from '../lib/format';
import { ConfirmDialog, Empty, Field, Modal, Skeleton } from '../components/ui';

const TYPE_LABEL = { OCCUPANCY: 'Occupancy', TIME_OF_DAY: 'Time of day', WEEKEND: 'Weekend' };
const isOverstayOnly = (r) => r.ruleType === 'TIME_OF_DAY' && r.startHour == null && r.overstayMultiplier != null;
const num = (v) => (v === '' || v == null ? null : Number(v));

function toDto(r, over = {}) {
  return {
    name: r.name,
    active: r.active,
    ruleType: r.ruleType,
    threshold: r.threshold ?? null,
    startHour: r.startHour ?? null,
    endHour: r.endHour ?? null,
    multiplier: r.multiplier,
    overstayMultiplier: r.overstayMultiplier ?? null,
    ...over,
  };
}

function RuleModal({ rule, onClose, onSaved }) {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: rule
      ? { ...rule, threshold: rule.threshold ?? '', startHour: rule.startHour ?? '', endHour: rule.endHour ?? '', overstayMultiplier: rule.overstayMultiplier ?? '' }
      : { name: '', ruleType: 'OCCUPANCY', active: true, threshold: '', startHour: '', endHour: '', multiplier: 1, overstayMultiplier: '' },
  });
  const type = watch('ruleType');

  async function onSubmit(v) {
    const dto = {
      name: v.name.trim(),
      active: !!v.active,
      ruleType: v.ruleType,
      threshold: v.ruleType === 'OCCUPANCY' ? num(v.threshold) : null,
      startHour: v.ruleType === 'TIME_OF_DAY' ? num(v.startHour) : null,
      endHour: v.ruleType === 'TIME_OF_DAY' ? num(v.endHour) : null,
      multiplier: Number(v.multiplier),
      overstayMultiplier: num(v.overstayMultiplier),
    };
    try {
      if (rule) await pricingApi.update(rule.id, dto);
      else await pricingApi.create(dto);
      toast.success(rule ? 'Rule updated' : 'Rule added');
      onSaved();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <Modal title={rule ? 'Edit rule' : 'Add rule'} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Rule name" error={errors.name?.message}>
          <input className="input" {...register('name', { required: 'Enter a name' })} />
        </Field>
        <Field label="Rule type">
          <select className="select" {...register('ruleType')}>
            {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        {type === 'OCCUPANCY' && (
          <Field label="Applies from occupancy (%)" hint="The rule applies from this occupancy up to the next rule's threshold. Use 0, 40, 70, 90 for the standard bands." error={errors.threshold?.message}>
            <input className="input" type="number" step="any" {...register('threshold', { required: 'Enter a percentage', min: { value: 0, message: 'Use 0 to 100' }, max: { value: 100, message: 'Use 0 to 100' } })} />
          </Field>
        )}
        {type === 'TIME_OF_DAY' && (
          <div className="two">
            <Field label="From hour (0–23)" error={errors.startHour?.message}>
              <input className="input" type="number" {...register('startHour', { required: 'Required', min: { value: 0, message: '0 to 23' }, max: { value: 23, message: '0 to 23' } })} />
            </Field>
            <Field label="To hour (1–24)" error={errors.endHour?.message}>
              <input className="input" type="number" {...register('endHour', { required: 'Required', min: { value: 0, message: '0 to 24' }, max: { value: 24, message: '0 to 24' } })} />
            </Field>
          </div>
        )}
        <div className="two">
          <Field label="Multiplier" error={errors.multiplier?.message}>
            <input className="input" type="number" step="0.05" {...register('multiplier', { required: 'Required', validate: (x) => Number(x) > 0 || 'Must be above 0' })} />
          </Field>
          <Field label="Overstay multiplier (optional)" hint="Per extra hour after the booked end">
            <input className="input" type="number" step="0.05" {...register('overstayMultiplier')} />
          </Field>
        </div>
        <label className="check"><input type="checkbox" {...register('active')} /> Rule is active</label>
        <p className="hint">Changes apply to new quotes only. Existing bookings keep the price they were booked at.</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={isSubmitting}>Save rule</button>
        </div>
      </form>
    </Modal>
  );
}

function Simulator({ rules }) {
  const [occ, setOcc] = useState(78);
  const [when, setWhen] = useState(() => format(new Date(Date.now() + 86400000), "yyyy-MM-dd'T'19:00"));
  const [hours, setHours] = useState(3);
  const [rate, setRate] = useState(40);
  const start = new Date(when);
  const valid = !Number.isNaN(start.getTime()) && hours > 0 && rate > 0;
  const q = valid ? quote({ rate: Number(rate), start, end: addHours(start, Number(hours)), rules, occupancyPct: Number(occ) }) : null;

  return (
    <div className="card stack">
      <h2>What would a driver pay?</h2>
      <div className="four">
        <Field label="Lot occupancy (%)"><input className="input" type="number" min="0" max="100" value={occ} onChange={(e) => setOcc(e.target.value)} /></Field>
        <Field label="Starts"><input className="input" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} /></Field>
        <Field label="Hours"><input className="input" type="number" min="0.5" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} /></Field>
        <Field label="Base rate (₹/h)"><input className="input" type="number" min="1" value={rate} onChange={(e) => setRate(e.target.value)} /></Field>
      </div>
      {q ? (
        <p className="sim-result">
          {money(q.rate)}/h × {q.hours}h = {money2(q.base)} × {q.occupancyX} occupancy
          {q.peakX !== 1 && ` × ${q.peakX} peak`}
          {q.weekendX !== 1 && ` × ${q.weekendX} weekend`} → <strong className="chip chip-orange">{money(q.total)}</strong>
        </p>
      ) : (
        <p className="err">Enter a valid start, hours and base rate.</p>
      )}
    </div>
  );
}

export default function Pricing() {
  const { rules, refreshAll, loading } = useLive();
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const occSorted = useMemo(() => rules.filter((r) => r.ruleType === 'OCCUPANCY' && r.threshold != null).sort((a, b) => a.threshold - b.threshold), [rules]);

  function condition(r) {
    if (isOverstayOnly(r)) return 'After the booked end time';
    if (r.ruleType === 'OCCUPANCY') {
      const i = occSorted.findIndex((x) => x.id === r.id);
      const next = occSorted[i + 1];
      if (r.threshold === 0 && next) return `Below ${next.threshold}%`;
      return next ? `${r.threshold}–${next.threshold}%` : `${r.threshold}% and above`;
    }
    if (r.ruleType === 'TIME_OF_DAY') return `${hourLabel(r.startHour ?? 0)}–${hourLabel(r.endHour ?? 0)}`;
    return 'Saturday and Sunday';
  }

  async function toggle(r) {
    try {
      await pricingApi.update(r.id, toDto(r, { active: !r.active }));
      await refreshAll();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function remove() {
    const r = deleting;
    try {
      await pricingApi.remove(r.id);
      toast.success('Rule deleted');
      setDeleting(null);
      await refreshAll();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  if (loading) return <Skeleton rows={5} />;

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="toolbar">
          <p className="muted">Overstay penalty: <strong>×{overstayMultiplier(rules)}</strong> the base rate for each extra hour.</p>
          <div className="spacer" />
          <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" /> Add rule</button>
        </div>
        {rules.length === 0 ? (
          <Empty title="No pricing rules">Without rules every quote is the base rate. Add a rule, or load the demo data.</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Rule</th><th>Type</th><th>Condition</th><th className="num">Multiplier</th><th>Active</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {rules.map((r) => (
                  <tr key={r.id} className={r.active ? undefined : 'dim'}>
                    <td data-label="Rule"><strong>{r.name}</strong></td>
                    <td data-label="Type">{isOverstayOnly(r) ? 'Overstay' : TYPE_LABEL[r.ruleType]}</td>
                    <td data-label="Condition">{condition(r)}</td>
                    <td data-label="Multiplier" className="num">
                      ×{isOverstayOnly(r) ? r.overstayMultiplier : r.multiplier}
                      {!isOverstayOnly(r) && r.overstayMultiplier != null && <div className="sub">overstay ×{r.overstayMultiplier}</div>}
                    </td>
                    <td data-label="Active">
                      <button type="button" role="switch" aria-checked={!!r.active} aria-label={`${r.name} active`} className={`switch${r.active ? ' on' : ''}`} onClick={() => toggle(r)}><i /></button>
                    </td>
                    <td className="actions">
                      <button type="button" className="icon-btn" aria-label={`Edit ${r.name}`} onClick={() => setEditing(r)}><Pencil size={16} /></button>
                      <button type="button" className="icon-btn" aria-label={`Delete ${r.name}`} onClick={() => setDeleting(r)}><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Simulator rules={rules} />
      {(adding || editing) && (
        <RuleModal rule={editing} onClose={() => { setAdding(false); setEditing(null); }} onSaved={() => { setAdding(false); setEditing(null); refreshAll(); }} />
      )}
      {deleting && (
        <ConfirmDialog title={`Delete "${deleting.name}"?`} confirmLabel="Delete rule" danger onClose={() => setDeleting(null)} onConfirm={remove}>
          <p>New quotes will stop using this rule. Existing bookings keep their price.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
