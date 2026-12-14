import { ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

export default function RequestCard({ ticket, showReporter = false }) {
  return (
    <Link className="request-card" to={`/requests/${ticket._id}`}>
      <div className="request-card-main">
        <div className="request-card-title-row">
          <span className="category-dot" data-category={ticket.category}>{ticket.category}</span>
          <span className={`priority-label priority-${ticket.priority.toLowerCase()}`}>{ticket.priority} priority</span>
        </div>
        <h3>{ticket.title}</h3>
        <p className="request-description">{ticket.description}</p>
        <div className="request-meta">
          <span><MapPin size={13} />{ticket.building} · {ticket.room}</span>
          {showReporter && ticket.reporter?.name && <span>Raised by {ticket.reporter.name}</span>}
          <span>{formatDate(ticket.createdAt)}</span>
        </div>
      </div>
      <div className="request-card-side">
        <StatusBadge status={ticket.status} />
        <ArrowUpRight size={17} className="request-arrow" />
      </div>
    </Link>
  );
}
