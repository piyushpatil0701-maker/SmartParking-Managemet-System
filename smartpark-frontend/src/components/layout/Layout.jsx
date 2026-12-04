import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { BadgePercent, BarChart3, CalendarPlus, Car, ClipboardList, LayoutDashboard, Map as MapIcon, ParkingSquare, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useActiveUser } from '../../context/ActiveUserContext';
import { useLive } from '../../context/LiveDataContext';
import UserSwitcher from './UserSwitcher';
import NotificationBell from './NotificationBell';
import { Skeleton } from '../ui';

const ALL = ['DRIVER', 'OPERATOR', 'MANAGER'];
const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['MANAGER'] },
  { to: '/map', label: 'Live map', icon: MapIcon, roles: ALL },
  { to: '/book', label: 'Book a slot', icon: CalendarPlus, roles: ALL },
  { to: '/bookings', label: (r) => (r === 'DRIVER' ? 'My bookings' : r === 'OPERATOR' ? 'Operator desk' : 'Bookings'), icon: ClipboardList, roles: ALL },
  { to: '/vehicles', label: (r) => (r === 'DRIVER' ? 'My vehicles' : 'Vehicles'), icon: Car, roles: ALL },
  { to: '/slots', label: 'Slots', icon: ParkingSquare, roles: ['MANAGER'] },
  { to: '/pricing', label: 'Pricing', icon: BadgePercent, roles: ['MANAGER'] },
  { to: '/reports', label: 'Reports', icon: BarChart3, roles: ['MANAGER'] },
];

const TITLES = {
  '/dashboard': 'Today at a glance',
  '/map': 'Live slot map',
  '/book': 'Book a slot',
  '/bookings': 'Bookings',
  '/vehicles': 'Vehicles',
  '/slots': 'Manage slots',
  '/pricing': 'Dynamic pricing rules',
  '/reports': 'Reports',
  '/setup': 'Set up demo data',
};

export default function Layout() {
  const { user, users, loading: usersLoading, error: usersError, reloadUsers } = useActiveUser();
  const { error, connected, refreshAll } = useLive();
  const { pathname } = useLocation();

  if (usersLoading) return <div className="boot"><Skeleton rows={4} /></div>;
  if (!usersError && users.length === 0 && pathname !== '/setup') return <Navigate to="/setup" replace />;

  const role = user?.userType || 'DRIVER';
  const items = NAV.filter((n) => n.roles.includes(role));
  const backendDown = usersError || error;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">P</span>
          <span>Smart<b>Park</b></span>
        </div>
        <nav className="nav" aria-label="Main">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : undefined)}>
              <Icon size={18} aria-hidden="true" />
              <span>{typeof label === 'function' ? label(role) : label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot" title={connected ? 'Receiving live events over WebSocket' : 'No WebSocket connection: refreshing every 10 seconds instead'}>
          {connected ? <Wifi size={14} aria-hidden="true" /> : <WifiOff size={14} aria-hidden="true" />}
          <span>{connected ? 'Live updates on' : 'Refreshing every 10s'}</span>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <h1>{TITLES[pathname] || 'SmartPark'}</h1>
          <div className="topbar-right">
            <NotificationBell />
            <UserSwitcher />
          </div>
        </header>
        {backendDown && (
          <div className="banner banner-danger" role="alert">
            <span>Cannot reach the backend at localhost:8080. Start Spring Boot, then retry.</span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => { reloadUsers(); refreshAll(); }}>
              <RefreshCw size={14} aria-hidden="true" /> Retry
            </button>
          </div>
        )}
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
