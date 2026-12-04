import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { formatDistanceToNowStrict } from 'date-fns';
import { useLive } from '../../context/LiveDataContext';

export default function NotificationBell() {
  const { notifications, unread, markAllRead } = useLive();
  const [open, setOpen] = useState(false);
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

  return (
    <div className="popover-host" ref={ref}>
      <button
        type="button"
        className="icon-btn bell"
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          if (open) markAllRead();
        }}
      >
        <Bell size={18} />
        {unread > 0 && <span className="bell-badge">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="popover right wide-pop">
          <div className="popover-title row-between">
            <span>Notifications</span>
            <button type="button" className="link-btn" onClick={markAllRead}>Mark all read</button>
          </div>
          {notifications.length === 0 && <p className="muted pad">Nothing yet. Overstays, no-shows and ready slots show up here.</p>}
          <ul className="notes">
            {notifications.map((n) => (
              <li key={n.id} className={`note note-${n.kind}${n.read ? '' : ' unread'}`}>
                <span>{n.message}</span>
                <time className="muted">{formatDistanceToNowStrict(new Date(n.at), { addSuffix: true })}</time>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
