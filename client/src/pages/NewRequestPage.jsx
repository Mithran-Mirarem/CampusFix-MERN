import { useState } from 'react';
import { ArrowLeft, ArrowRight, Info, MapPin, Paperclip, Send, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const initialForm = {
  title: '', description: '', category: 'Classroom Equipment', building: '', room: '', priority: 'Medium',
};

export default function NewRequestPage() {
  const { request } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [details, setDetails] = useState([]);
  const [busy, setBusy] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setDetails([]);
    try {
      const data = await request('/tickets', { method: 'POST', body: JSON.stringify(form) });
      navigate(`/requests/${data.ticket._id}`, { replace: true, state: { created: true } });
    } catch (submitError) {
      setError(submitError.message);
      setDetails(submitError.details || []);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-stack form-page">
      <div className="back-row"><Link to="/dashboard"><ArrowLeft size={15} /> Back to overview</Link><span>NEW SERVICE REQUEST</span></div>
      <section className="form-intro"><div className="section-kicker">TELL US WHAT NEEDS ATTENTION</div><h2>Let’s get it sorted.</h2><p>Give us a few details so the maintenance team can find the issue and take the right next step.</p></section>

      <form className="request-form-card" onSubmit={submit}>
        <div className="form-section-heading"><div className="form-section-number">01</div><div><h3>What’s happening?</h3><p>Describe the issue in plain language.</p></div></div>
        <div className="form-grid">
          <label className="field-label field-full">Short title<input name="title" value={form.title} onChange={update} placeholder="e.g. Projector not switching on" minLength={5} maxLength={100} required /><small>Keep it specific. 5–100 characters.</small></label>
          <label className="field-label field-full">Describe the issue<textarea name="description" value={form.description} onChange={update} placeholder="What happened? When did you notice it? Is it affecting a class or activity?" rows={4} minLength={10} maxLength={1500} required /><small>Include anything that might help the team reproduce or locate the problem.</small></label>
          <label className="field-label">Category<select name="category" value={form.category} onChange={update} required>{['Electrical', 'Plumbing', 'Internet & Network', 'Classroom Equipment', 'Furniture', 'Cleanliness', 'Other'].map((value) => <option key={value}>{value}</option>)}</select></label>
          <label className="field-label">Priority<select name="priority" value={form.priority} onChange={update}><option>Low</option><option>Medium</option><option>High</option></select><small>Choose High only when the issue needs urgent attention.</small></label>
        </div>

        <div className="form-section-divider" />
        <div className="form-section-heading"><div className="form-section-number">02</div><div><h3>Where should we look?</h3><p>A precise location saves time.</p></div></div>
        <div className="form-grid location-grid">
          <label className="field-label">Building / block<input name="building" value={form.building} onChange={update} placeholder="e.g. Main Block" minLength={2} maxLength={80} required /></label>
          <label className="field-label">Room / area<input name="room" value={form.room} onChange={update} placeholder="e.g. Lab 204" maxLength={24} required /></label>
        </div>

        {error && <div className="form-error" role="alert">{error}{details.map((item, index) => <span key={`${item.field}-${index}`}>{item.field}: {item.message}</span>)}</div>}
        <div className="form-assurance"><ShieldCheck size={16} /><span>Your request is visible to the maintenance team and to you.</span><span className="form-assurance-right"><Info size={14} /> No file uploads in this version</span></div>
        <div className="form-actions"><Link to="/dashboard" className="secondary-button">Cancel</Link><button className="primary-button" disabled={busy}>{busy ? 'Submitting…' : 'Submit request'}<Send size={16} /></button></div>
      </form>
    </div>
  );
}
