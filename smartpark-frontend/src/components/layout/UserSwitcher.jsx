import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Check, ChevronDown, Plus, UserRound } from 'lucide-react';
import { useActiveUser } from '../../context/ActiveUserContext';
import { userApi } from '../../api/userApi';
import { errorMessage } from '../../api/axiosClient';
import { USER_TYPE_LABEL } from '../../lib/format';
import { Field, Modal } from '../ui';

function AddUserModal({ onClose }) {
  const { reloadUsers, setActiveUserId } = useActiveUser();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { userType: 'DRIVER' } });

  const onSubmit = async (v) => {
    try {
      const u = await userApi.create({ fullName: v.fullName.trim(), email: v.email.trim(), userType: v.userType, mobile: v.mobile?.trim() || null });
      await reloadUsers();
      setActiveUserId(u.id);
      toast.success(`${u.fullName} added`);
      onClose();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <Modal title="Add user" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="stack" noValidate>
        <Field label="Full name" error={errors.fullName?.message}>
          <input className="input" {...register('fullName', { required: 'Enter a name' })} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input className="input" type="email" {...register('email', { required: 'Enter an email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
        </Field>
        <div className="two">
          <Field label="Role">
            <select className="select" {...register('userType')}>
              {Object.entries(USER_TYPE_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Mobile (optional)">
            <input className="input" inputMode="tel" {...register('mobile')} />
          </Field>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={isSubmitting}>Add user</button>
        </div>
      </form>
    </Modal>
  );
}

export default function UserSwitcher() {
  const { users, user, setActiveUserId } = useActiveUser();
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;
  const groups = ['DRIVER', 'OPERATOR', 'MANAGER'];

  return (
    <div className="popover-host" ref={ref}>
      <button type="button" className="pill" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}>
        <UserRound size={16} aria-hidden="true" />
        <span>{user.fullName.split(' ')[0]} ({USER_TYPE_LABEL[user.userType]})</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <div className="popover right" role="menu">
          <div className="popover-title">Act as</div>
          {groups.map((g) => {
            const list = users.filter((u) => u.userType === g);
            if (!list.length) return null;
            return (
              <div key={g}>
                <div className="popover-group">{USER_TYPE_LABEL[g]}s</div>
                {list.map((u) => (
                  <button key={u.id} type="button" role="menuitem" className="menu-item" onClick={() => { setActiveUserId(u.id); setOpen(false); }}>
                    <span>{u.fullName}</span>
                    {u.id === user.id && <Check size={14} aria-label="Current user" />}
                  </button>
                ))}
              </div>
            );
          })}
          <button type="button" className="menu-item menu-add" onClick={() => { setOpen(false); setAdding(true); }}>
            <Plus size={14} aria-hidden="true" /> Add user
          </button>
        </div>
      )}
      {adding && <AddUserModal onClose={() => setAdding(false)} />}
    </div>
  );
}
