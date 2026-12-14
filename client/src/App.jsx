import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import AppShell from './components/AppShell.jsx';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import TicketsPage from './pages/TicketsPage.jsx';
import NewRequestPage from './pages/NewRequestPage.jsx';
import TicketDetailPage from './pages/TicketDetailPage.jsx';

function FullPageLoader() {
  return <div className="full-page-loader"><div className="loader-mark">C</div><span>Opening your workspace…</span></div>;
}

function ProtectedArea({ staffOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (staffOnly && user.role !== 'staff') return <Navigate to="/dashboard" replace />;
  return <AppShell />;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

export default function App() {
  const { loading } = useAuth();
  if (loading) return <FullPageLoader />;

  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage />} />
      <Route element={<ProtectedArea />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/new-request" element={<NewRequestPage />} />
        <Route path="/my-requests" element={<TicketsPage />} />
        <Route path="/requests/:ticketId" element={<TicketDetailPage />} />
      </Route>
      <Route element={<ProtectedArea staffOnly />}>
        <Route path="/all-requests" element={<TicketsPage staffView />} />
      </Route>
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
