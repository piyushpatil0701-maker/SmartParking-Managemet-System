import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Database } from 'lucide-react';
import { loadDemoData } from '../lib/demoData';
import { useActiveUser } from '../context/ActiveUserContext';
import { useLive } from '../context/LiveDataContext';
import { errorMessage } from '../api/axiosClient';

export default function Setup() {
  const { reloadUsers } = useActiveUser();
  const { refreshAll, slots } = useLive();
  const navigate = useNavigate();
  const [step, setStep] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const r = await loadDemoData(setStep);
      await Promise.all([reloadUsers(), refreshAll()]);
      if (r.failed) toast(`Done with ${r.failed} items that could not be created. ${r.created} created, ${r.skipped} already existed.`, { icon: '⚠️' });
      else toast.success(`Demo data ready: ${r.created} created, ${r.skipped} already existed.`);
      navigate('/map');
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      setStep(null);
    }
  }

  return (
    <div className="card setup">
      <Database size={28} aria-hidden="true" />
      <h2>Your database is empty</h2>
      <p>
        SmartPark needs users, vehicles, parking slots and pricing rules before the map and booking screens have anything to show.
        This creates 9 users (3 drivers, 3 operators, 3 managers), 5 vehicles, 60 slots across 3 levels and the default pricing rules.
      </p>
      <p className="muted">Anything that already exists is skipped, so it is safe to run again. {slots.length > 0 && `Found ${slots.length} slots already.`}</p>
      <button type="button" className="btn btn-primary" onClick={run} disabled={busy}>
        {busy ? `${step ?? 'Working'}…` : 'Load demo data'}
      </button>
    </div>
  );
}
