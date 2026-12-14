import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import RequestCard from '../components/RequestCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

const statuses = ['', 'New', 'In Progress', 'On Hold', 'Resolved', 'Rejected'];
const categories = ['', 'Electrical', 'Plumbing', 'Internet & Network', 'Classroom Equipment', 'Furniture', 'Cleanliness', 'Other'];

export default function TicketsPage({ staffView = false }) {
  const { request } = useAuth();
  const [filters, setFilters] = useState({ search: '', status: '', category: '' });
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      Object.entries(filters).forEach(([key, value]) => { if (value.trim()) params.set(key, value.trim()); });
      try {
        const data = await request(`/tickets?${params.toString()}`);
        if (active) {
          setTickets(data.tickets);
          setPagination(data.pagination);
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);
    return () => { active = false; clearTimeout(timer); };
  }, [request, filters, page]);

  function updateFilter(event) {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
    setPage(1);
  }

  function resetFilters() {
    setFilters({ search: '', status: '', category: '' });
    setPage(1);
  }

  return (
    <div className="page-stack">
      <section className="list-intro"><div><h2>{staffView ? 'All campus requests' : 'Everything you’ve reported'}</h2><p>{staffView ? 'Review new reports, adjust priorities and keep the queue moving.' : 'A single place to check progress and revisit earlier reports.'}</p></div><div className="result-count">{pagination?.total ?? 0} <span>requests</span></div></section>

      <section className="filter-bar">
        <label className="search-field"><Search size={17} /><input name="search" value={filters.search} onChange={updateFilter} placeholder="Search title, building or room…" /></label>
        <label className="select-filter"><span>Status</span><select name="status" value={filters.status} onChange={updateFilter}>{statuses.map((status) => <option key={status} value={status}>{status || 'All statuses'}</option>)}</select></label>
        <label className="select-filter"><span>Category</span><select name="category" value={filters.category} onChange={updateFilter}>{categories.map((category) => <option key={category} value={category}>{category || 'All categories'}</option>)}</select></label>
        <button className="reset-button" onClick={resetFilters} title="Clear filters"><RotateCcw size={15} /> Reset</button>
      </section>

      {error && <div className="inline-error">{error}</div>}
      <section className="content-panel compact-panel">
        <div className="panel-heading"><div><div className="section-kicker">REQUEST REGISTER</div><h2>{loading ? 'Loading…' : `${pagination?.total ?? 0} matching requests`}</h2></div><SlidersHorizontal size={18} className="muted-icon" /></div>
        {loading ? <div className="loading-state">Fetching requests…</div> : tickets.length ? <div className="request-list">{tickets.map((ticket) => <RequestCard key={ticket._id} ticket={ticket} showReporter={staffView} />)}</div> : <EmptyState title="No matching requests" description="Try changing your filters, or clear them to see the full list." />}
      </section>

      {pagination && pagination.pages > 1 && <div className="pagination"><span>Page {pagination.page} of {pagination.pages}</span><div><button className="secondary-button small" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button><button className="secondary-button small" disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>}
    </div>
  );
}
