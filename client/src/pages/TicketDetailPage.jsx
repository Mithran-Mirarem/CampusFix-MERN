import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Check, ChevronDown, MapPin, MessageSquareText, ShieldCheck, UserRound, Wrench } from 'lucide-react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

export default function TicketDetailPage() {
  const { ticketId } = useParams();
  const { user, request } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isStaff = user?.role === 'staff';
  const [ticket, setTicket] = useState(null);
  const [allowedTransitions, setAllowedTransitions] = useState([]);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.created ? 'Your request has been submitted.' : '');

  const loadTicket = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await request(`/tickets/${ticketId}`);
      setTicket(data.ticket);
      setAllowedTransitions(data.allowedTransitions || []);
      setStatus(data.ticket.status);
      setPriority(data.ticket.priority);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [request, ticketId]);

  useEffect(() => { loadTicket(); }, [loadTicket]);

  async function saveUpdate(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const data = await request(`/tickets/${ticketId}/manage`, {
        method: 'PATCH',
        body: JSON.stringify({ status, priority, note }),
      });
      setTicket(data.ticket);
      const refreshed = await request(`/tickets/${ticketId}`);
      setAllowedTransitions(refreshed.allowedTransitions || []);
      setStatus(refreshed.ticket.status);
      setPriority(refreshed.ticket.priority);
      setNote('');
      setSuccess('Request updated successfully.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="loading-state detail-loading">Loading request details…</div>;
  if (error && !ticket) return <div className="page-stack"><div className="inline-error">{error}</div><Link to="/dashboard" className="secondary-button fit-button"><ArrowLeft size={15} /> Back to overview</Link></div>;
  if (!ticket) return null;

  return (
    <div className="page-stack detail-page">
      <div className="back-row"><Link to={isStaff ? '/all-requests' : '/my-requests'}><ArrowLeft size={15} /> Back to {isStaff ? 'request queue' : 'my requests'}</Link><span>REQUEST ID · {ticket._id.slice(-8).toUpperCase()}</span></div>
      {success && <div className="success-message"><Check size={16} />{success}</div>}
      {error && <div className="inline-error">{error}</div>}

      <section className="detail-heading-card">
        <div className="detail-topline"><span className="category-dot">{ticket.category}</span><StatusBadge status={ticket.status} /><span className={`priority-label priority-${ticket.priority.toLowerCase()}`}>{ticket.priority} priority</span></div>
        <h2>{ticket.title}</h2>
        <p>{ticket.description}</p>
        <div className="detail-facts"><span><MapPin size={15} />{ticket.building} · {ticket.room}</span><span><CalendarDays size={15} />Submitted {formatDate(ticket.createdAt)}</span><span><UserRound size={15} />{ticket.reporter?.name || 'Campus user'}</span></div>
      </section>

      <div className="detail-grid">
        <section className="content-panel activity-panel">
          <div className="panel-heading"><div><div className="section-kicker">THE PAPER TRAIL</div><h2>Request activity</h2></div><MessageSquareText size={18} className="muted-icon" /></div>
          <div className="timeline">
            {[...(ticket.activity || [])].reverse().map((item, index) => (
              <div className="timeline-item" key={`${item.action}-${item.createdAt}-${index}`}>
                <div className="timeline-rail"><span className={index === 0 ? 'timeline-dot current' : 'timeline-dot'} /></div>
                <div className="timeline-copy"><div className="timeline-title-row"><strong>{item.action}</strong><time>{formatDate(item.createdAt)}</time></div>{item.note && <p>{item.note}</p>}<span className="timeline-by">Updated by {item.changedBy?.name || 'CampusFix'}</span></div>
              </div>
            ))}
          </div>
        </section>

        <aside className="detail-side-column">
          {isStaff ? (
            <form className="content-panel manage-panel" onSubmit={saveUpdate}>
              <div className="panel-heading"><div><div className="section-kicker">STAFF WORKSPACE</div><h2>Manage request</h2></div><Wrench size={18} className="muted-icon" /></div>
              <label className="field-label">Update status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value={ticket.status}>{ticket.status} (current)</option>{allowedTransitions.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
              <label className="field-label">Priority<select value={priority} onChange={(event) => setPriority(event.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label>
              <label className="field-label">Update note<textarea value={note} onChange={(event) => setNote(event.target.value)} rows={4} maxLength={500} placeholder="Add a short update for the person who reported this…" /></label>
              <button className="primary-button full-button" disabled={busy || (status === ticket.status && priority === ticket.priority && !note.trim())}>{busy ? 'Saving…' : 'Save changes'}<Check size={16} /></button>
              <div className="manage-hint"><ShieldCheck size={14} /> Staff updates are visible to the requester.</div>
            </form>
          ) : (
            <section className="content-panel status-panel"><div className="section-kicker">CURRENT PROGRESS</div><h3>{ticket.status === 'Resolved' ? 'All sorted.' : ticket.status === 'Rejected' ? 'Request closed.' : 'Your request is in the queue.'}</h3><p>{ticket.status === 'Resolved' ? 'The maintenance team has marked this issue as resolved.' : ticket.status === 'Rejected' ? 'The maintenance team could not proceed with this request.' : 'The maintenance team can see your report. Updates will appear in the activity timeline.'}</p><div className="status-panel-line"><span className="online-dot" />Request tracking is active</div></section>
          )}
          <section className="small-info-card"><div className="info-card-icon"><ShieldCheck size={17} /></div><div><strong>Need to add context?</strong><p>Contact your department or campus office and mention request ID <b>{ticket._id.slice(-8).toUpperCase()}</b>.</p></div></section>
        </aside>
      </div>
    </div>
  );
}
