import { format } from 'date-fns';

const inr0 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });

const valid = (n) => n != null && n !== '' && !Number.isNaN(Number(n));
export const money = (n) => (valid(n) ? inr0.format(Number(n)) : '—');
export const money2 = (n) => (valid(n) ? inr2.format(Number(n)) : '—');

export const pad2 = (n) => String(n).padStart(2, '0');
export const hourLabel = (h) => `${pad2(h)}:00`;

export const fmtTime = (d) => format(new Date(d), 'HH:mm');
export const fmtDay = (d) => format(new Date(d), 'EEE d MMM');
export const fmtDateTime = (d) => (d ? format(new Date(d), 'd MMM, HH:mm') : '—');

export function fmtWindow(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  const sameDay = format(s, 'yyyy-MM-dd') === format(e, 'yyyy-MM-dd');
  return sameDay ? `${fmtTime(s)}–${fmtTime(e)}` : `${format(s, 'd MMM HH:mm')} – ${format(e, 'd MMM HH:mm')}`;
}

export function fmtDuration(mins) {
  const m = Math.max(0, Math.round(mins));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (!h) return `${r}m`;
  return r ? `${h}h ${pad2(r)}m` : `${h}h`;
}

export function fmtCountdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h ? `${h}h ${pad2(m)}m` : `${pad2(m)}:${pad2(sec)}`;
}

export const shortCode = (code = '') => code.replace(/^L\d+-/, '');

export const SLOT_TYPE_LABEL = { STANDARD: 'Standard', EV: 'EV charging', DISABLED: 'Accessible', BIKE: 'Bike' };
export const USER_TYPE_LABEL = { DRIVER: 'Driver', OPERATOR: 'Operator', MANAGER: 'Manager' };
export const VEHICLE_TYPES = ['CAR', 'SUV', 'EV', 'BIKE'];
export const SLOT_TYPES = ['STANDARD', 'EV', 'DISABLED', 'BIKE'];

export function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
