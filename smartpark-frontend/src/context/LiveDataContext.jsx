import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { slotApi } from '../api/slotApi';
import { bookingApi } from '../api/bookingApi';
import { pricingApi } from '../api/pricingApi';
import { vehicleApi } from '../api/userApi';
import { useSlotSocket } from '../hooks/useSlotSocket';
import { useActiveUser } from './ActiveUserContext';
import { CHECKIN_EARLY_MIN, NO_SHOW_AFTER_MIN, effectiveStatus, minutesOver } from '../lib/status';

const Ctx = createContext(null);
const POLL_MS = 10000;
const RECENT_MS = 12 * 3600000;

export function LiveDataProvider({ children }) {
  const { user } = useActiveUser();
  const [data, setData] = useState({ slots: [], bookings: [], rules: [], vehicles: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const [notifications, setNotifications] = useState([]);
  const seen = useRef(new Set());

  // scope 'live' = slots + bookings (polled); 'all' also reloads pricing rules and vehicles.
  const refresh = useCallback(async (scope = 'live') => {
    try {
      const jobs = [slotApi.list(), bookingApi.list()];
      if (scope === 'all') jobs.push(pricingApi.rules(), vehicleApi.list());
      const [slots, bookings, rules, vehicles] = await Promise.all(jobs);
      setData((d) => ({ slots, bookings, rules: rules ?? d.rules, vehicles: vehicles ?? d.vehicles }));
      setError(null);
      setNow(new Date());
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);
  const refreshAll = useCallback(() => refresh('all'), [refresh]);

  useEffect(() => {
    refresh('all');
    const id = setInterval(() => refresh('live'), POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  const addNotification = useCallback((n) => {
    setNotifications((prev) => [{ read: false, at: new Date().toISOString(), ...n }, ...prev].slice(0, 50));
  }, []);

  // Slot and alert events pushed by the backend (once it publishes them) refresh the map at once.
  const connected = useSlotSocket({
    onSlotEvent: () => refresh('live'),
    onAlert: (m) => {
      addNotification({ id: `ws-${Date.now()}`, kind: 'info', message: m.message || m.type || 'Alert received' });
      refresh('live');
    },
  });

  // Overstay / no-show / "slot ready" notifications, derived from the clock until the backend scheduler exists.
  useEffect(() => {
    if (!user) return;
    const staff = user.userType !== 'DRIVER';
    const fresh = [];
    for (const b of data.bookings) {
      const own = b.userId === user.id;
      if (!staff && !own) continue;
      const st = effectiveStatus(b, now);
      const endedMs = now.getTime() - new Date(b.endTime).getTime();
      const startMs = new Date(b.startTime).getTime();
      let key = null;
      let message = '';
      let kind = 'info';
      if (st === 'OVERSTAY' && b.status !== 'COMPLETED' && endedMs < RECENT_MS) {
        key = `ov-${b.id}`;
        kind = 'danger';
        message = `${b.plateNumber} is overstaying at ${b.slotCode} (+${minutesOver(b, now)} min)`;
      } else if (staff && st === 'NO_SHOW' && b.status === 'RESERVED' && now.getTime() - startMs < RECENT_MS) {
        key = `ns-${b.id}`;
        kind = 'warn';
        message = `${b.plateNumber} did not arrive for ${b.slotCode}. Release the slot if it is needed.`;
      } else if (
        own &&
        b.status === 'RESERVED' &&
        now.getTime() >= startMs - CHECKIN_EARLY_MIN * 60000 &&
        now.getTime() <= startMs + NO_SHOW_AFTER_MIN * 60000
      ) {
        key = `rd-${b.id}`;
        kind = 'ok';
        message = `Your slot ${b.slotCode} is ready. Check in at the gate with ${b.bookingCode}.`;
      }
      if (!key) continue;
      const full = `${user.id}:${key}`;
      if (seen.current.has(full)) continue;
      seen.current.add(full);
      fresh.push({ id: full, kind, message });
    }
    if (!fresh.length) return;
    fresh.slice(0, 2).forEach((n) => (n.kind === 'ok' ? toast.success(n.message) : toast(n.message, { icon: n.kind === 'danger' ? '⏰' : '⚠️' })));
    setNotifications((prev) => [...fresh.map((n) => ({ read: false, at: new Date().toISOString(), ...n })), ...prev].slice(0, 50));
  }, [data.bookings, now, user]);

  const markAllRead = useCallback(() => setNotifications((p) => p.map((n) => ({ ...n, read: true }))), []);
  const unread = notifications.filter((n) => !n.read).length;

  const value = useMemo(
    () => ({ ...data, loading, error, now, connected, refresh, refreshAll, notifications, unread, markAllRead }),
    [data, loading, error, now, connected, refresh, refreshAll, notifications, unread, markAllRead]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLive = () => useContext(Ctx);
