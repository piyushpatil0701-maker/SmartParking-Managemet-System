import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Car, Plus, Trash2 } from 'lucide-react';
import { useLive } from '../context/LiveDataContext';
import { useActiveUser } from '../context/ActiveUserContext';
import { vehicleApi } from '../api/userApi';
import { errorMessage } from '../api/axiosClient';
import { VEHICLE_TYPES } from '../lib/format';
import { ConfirmDialog, Empty, Field, Modal, Skeleton } from '../components/ui';

function VehicleModal({ onClose, onSaved }) {
  const { user, users } = useActiveUser();
  const driver = user?.userType === 'DRIVER';
  const owners = users.filter((u) => u.userType === 'DRIVER');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { plateNumber: '', vehicleType: 'CAR', ownerId: String(driver ? user.id : owners[0]?.id ?? user?.id ?? '') },
  });

  async function onSubmit(v) {
    try {
      await vehicleApi.create({ plateNumber: v.plateNumber.trim().toUpperCase(), vehicleType: v.vehicleType, ownerId: Number(v.ownerId) });
      toast.success('Vehicle registered');
      onSaved();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <Modal title="Register a vehicle" onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Plate number" hint="For example MH12 AB 1234" error={errors.plateNumber?.message}>
          <input className="input" {...register('plateNumber', { required: 'Enter the plate number' })} />
        </Field>
        <Field label="Vehicle type">
          <select className="select" {...register('vehicleType')}>{VEHICLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
        </Field>
        {!driver && (
          <Field label="Owner">
            <select className="select" {...register('ownerId')}>
              {(owners.length ? owners : users).map((u) => <option key={u.id} value={u.id}>{u.fullName}</option>)}
            </select>
          </Field>
        )}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={isSubmitting}>Register vehicle</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Vehicles() {
  const { vehicles, refreshAll, loading } = useLive();
  const { user, users } = useActiveUser();
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const driver = user?.userType === 'DRIVER';

  const rows = useMemo(() => (driver ? vehicles.filter((v) => v.ownerId === user.id) : vehicles), [vehicles, driver, user]);
  const ownerName = (id) => users.find((u) => u.id === id)?.fullName ?? `User ${id}`;

  async function remove() {
    const v = deleting;
    try {
      await vehicleApi.remove(v.id);
      toast.success(`${v.plateNumber} removed`);
      setDeleting(null);
      await refreshAll();
    } catch (e) {
      setDeleting(null);
      toast.error(errorMessage(e));
    }
  }

  if (loading) return <Skeleton rows={4} />;

  return (
    <div className="stack-lg">
      <div className="card toolbar">
        <p className="muted">{driver ? 'Vehicles registered to you.' : 'All registered vehicles.'}</p>
        <div className="spacer" />
        <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" /> Add vehicle</button>
      </div>
      {rows.length === 0 ? (
        <Empty icon={Car} title="No vehicles yet">Register a vehicle to start booking slots.</Empty>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Plate</th><th>Type</th>{!driver && <th>Owner</th>}<th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id}>
                  <td data-label="Plate"><strong>{v.plateNumber}</strong></td>
                  <td data-label="Type">{v.vehicleType}</td>
                  {!driver && <td data-label="Owner">{ownerName(v.ownerId)}</td>}
                  <td className="actions"><button type="button" className="icon-btn" aria-label={`Remove ${v.plateNumber}`} onClick={() => setDeleting(v)}><Trash2 size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {adding && <VehicleModal onClose={() => setAdding(false)} onSaved={() => { setAdding(false); refreshAll(); }} />}
      {deleting && (
        <ConfirmDialog title={`Remove ${deleting.plateNumber}?`} confirmLabel="Remove vehicle" danger onClose={() => setDeleting(null)} onConfirm={remove}>
          <p>Vehicles that already have bookings cannot be removed.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
