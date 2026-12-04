import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ActiveUserProvider, useActiveUser } from './context/ActiveUserContext';
import { LiveDataProvider } from './context/LiveDataContext';
import Layout from './components/layout/Layout';
import LiveMap from './pages/LiveMap';
import BookSlot from './pages/BookSlot';
import Bookings from './pages/Bookings';
import Dashboard from './pages/Dashboard';
import Pricing from './pages/Pricing';
import Reports from './pages/Reports';
import Slots from './pages/Slots';
import Vehicles from './pages/Vehicles';
import Setup from './pages/Setup';

function Home() {
  const { user } = useActiveUser();
  return <Navigate to={user?.userType === 'MANAGER' ? '/dashboard' : '/map'} replace />;
}

export default function App() {
  return (
    <ActiveUserProvider>
      <LiveDataProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="map" element={<LiveMap />} />
            <Route path="book" element={<BookSlot />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="slots" element={<Slots />} />
            <Route path="pricing" element={<Pricing />} />
            <Route path="reports" element={<Reports />} />
            <Route path="setup" element={<Setup />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
        <Toaster position="top-right" toastOptions={{ style: { background: '#1E293B', color: '#fff', borderRadius: 8, fontSize: 14 } }} />
      </LiveDataProvider>
    </ActiveUserProvider>
  );
}
