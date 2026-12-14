import { useEffect, useState } from 'react';
import { Activity, ArrowRight, CheckCircle2, ClipboardList, Clock3, Plus, Wrench, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import RequestCard from '../components/RequestCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

function MetricCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon metric-${tone}`}><Icon size={18} /></div>
      <div className="metric-copy"><span>{label}</span><strong>{value}</strong><small>{hint}</small></div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, request } = useAuth();
  const isStaff = user?.role === 'staff';
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [statsData, ticketData] = await Promise.all([
          request('/tickets/stats'),
          request('/tickets?limit=4'),
        ]);
        if (active) {
          setStats(statsData);
          setTickets(ticketData.tickets);
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => { active = false; };
  }, [request]);

  const greeting = new Intl.DateTimeFormat('en', { hour: 'numeric' }).format(new Date()).includes('PM') ? 'Good afternoon' : 'Good morning';

  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div><div className="section-kicker">{isStaff ? 'OPERATIONS SNAPSHOT' : 'YOUR CAMPUS SNAPSHOT'}</div><h2>{greeting}, {user?.name?.split(' ')[0] || 'there'}.</h2><p>{isStaff ? 'Here’s what’s moving through the maintenance desk today.' : 'Here’s the latest on the spaces and services you’ve flagged.'}</p></div>
        {!isStaff && <Link className="primary-button" to="/new-request"><Plus size={17} /> New request</Link>}
        {isStaff && <Link className="secondary-button" to="/all-requests">Open request queue <ArrowRight size={15} /></Link>}
      </section>

      {error && <div className="inline-error">{error}</div>}
      <section className="metrics-grid">
        <MetricCard label="Total requests" value={loading ? '—' : stats?.total ?? 0} hint="All submitted requests" icon={ClipboardList} tone="blue" />
        <MetricCard label="Active requests" value={loading ? '—' : stats?.active ?? 0} hint="Still need attention" icon={Activity} tone="amber" />
        <MetricCard label="Resolved" value={loading ? '—' : stats?.resolved ?? 0} hint="Marked as complete" icon={CheckCircle2} tone="green" />
        <MetricCard label="High priority" value={loading ? '—' : stats?.highPriority ?? 0} hint="Open high-priority items" icon={Zap} tone="rose" />
      </section>

      <section className="content-panel">
        <div className="panel-heading"><div><div className="section-kicker">LATEST ACTIVITY</div><h2>{isStaff ? 'Recently submitted' : 'Your recent requests'}</h2></div><Link to={isStaff ? '/all-requests' : '/my-requests'} className="text-link">View all <ArrowRight size={15} /></Link></div>
        {loading ? <div className="loading-state">Loading requests…</div> : tickets.length ? <div className="request-list">{tickets.map((ticket) => <RequestCard key={ticket._id} ticket={ticket} showReporter={isStaff} />)}</div> : <EmptyState title="A clean slate" description={isStaff ? 'New campus requests will show up here.' : 'You haven’t reported an issue yet. When you do, you can track it here.'} />}
      </section>

      <section className="tip-strip"><div className="tip-mark"><Wrench size={18} /></div><div><strong>A useful request is a clear request.</strong><p>Add the exact building, room and what happened. It helps the right person act faster.</p></div><Clock3 size={18} className="tip-clock" /></section>
    </div>
  );
}

