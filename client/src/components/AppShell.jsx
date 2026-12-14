import { useMemo } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, ArrowUpRight, Bell, Building2, ClipboardList, LayoutDashboard,
  LogOut, Plus, Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const titles = [
  { match: '/dashboard', title: 'Overview', eyebrow: 'YOUR CAMPUS, IN GOOD SHAPE' },
  { match: '/new-request', title: 'Report an issue', eyebrow: 'LET’S GET IT SORTED' },
  { match: '/my-requests', title: 'My requests', eyebrow: 'YOUR SERVICE HISTORY' },
  { match: '/all-requests', title: 'Request queue', eyebrow: 'MAINTENANCE OPERATIONS' },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const page = useMemo(() => titles.find((item) => location.pathname.startsWith(item.match)) || { title: 'Request details', eyebrow: 'SERVICE REQUEST' }, [location.pathname]);
  const isStaff = user?.role === 'staff';

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/dashboard" className="brand-lockup">
          <span className="brand-mark"><Wrench size={19} strokeWidth={2.5} /></span>
          <span className="brand-name">campusfix<span>.</span><small>FACILITIES, WITHOUT THE FRICTION</small></span>
        </NavLink>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav">
          <NavLink to="/dashboard"><LayoutDashboard size={17} />Overview</NavLink>
          {isStaff ? (
            <NavLink to="/all-requests"><ClipboardList size={17} />Request queue</NavLink>
          ) : (
            <>
              <NavLink to="/new-request"><Plus size={17} />Report an issue</NavLink>
              <NavLink to="/my-requests"><Activity size={17} />My requests</NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-note">
          <div className="note-icon"><Building2 size={16} /></div>
          <strong>Small fixes matter.</strong>
          <p>A clearer way to keep classrooms, labs and shared spaces working.</p>
        </div>

        <div className="sidebar-user">
          <div className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</div>
          <div className="sidebar-user-copy"><strong>{user?.name}</strong><span>{isStaff ? 'Maintenance staff' : 'Student account'}</span></div>
          <button className="icon-button logout-button" onClick={handleLogout} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="page-heading"><span>{page.eyebrow}</span><h1>{page.title}</h1></div>
          <div className="topbar-right">
            <div className="topbar-status"><span className="online-dot" /> Campus service workspace</div>
            <div className="topbar-divider" />
            <button className="icon-button notification-button" title="Notifications are not included in this assessment build" aria-label="Notifications" disabled><Bell size={18} /></button>
            <div className="topbar-avatar">{user?.name?.slice(0, 1).toUpperCase()}</div>
          </div>
        </header>

        <div className="content-area"><Outlet /></div>
        <footer className="app-footer"><span>CampusFix · Campus services, made clearer.</span><span>Built for better shared spaces <ArrowUpRight size={12} /></span></footer>
      </main>
    </div>
  );
}
