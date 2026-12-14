import { useState } from 'react';
import { ArrowRight, Check, ShieldCheck, Sparkles, Wrench } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const location = useLocation();
  const isRegister = location.pathname === '/register';
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-story">
        <Link to="/login" className="brand-lockup auth-brand">
          <span className="brand-mark"><Wrench size={19} strokeWidth={2.5} /></span>
          <span className="brand-name">campusfix<span>.</span><small>FACILITIES, WITHOUT THE FRICTION</small></span>
        </Link>
        <div className="story-copy">
          <div className="story-kicker"><Sparkles size={14} /> A BETTER WAY TO TAKE CARE OF CAMPUS</div>
          <h1>Good spaces<br />help good work<br /><em>happen.</em></h1>
          <p>From a flickering light to a lab that needs attention, make campus issues easier to report, track and resolve.</p>
          <div className="story-points">
            <div><span><Check size={14} /></span>Every request has a clear status</div>
            <div><span><Check size={14} /></span>Updates stay in one place</div>
            <div><span><Check size={14} /></span>Less chasing. More fixing.</div>
          </div>
        </div>
        <div className="story-foot"><span>MADE FOR THE PEOPLE WHO USE CAMPUS EVERY DAY</span><span>01 / 03</span></div>
        <div className="story-orbit orbit-one" /><div className="story-orbit orbit-two" />
      </section>

      <section className="auth-panel">
        <div className="auth-panel-top"><span>WELCOME TO CAMPUSFIX</span><span className="secure-label"><ShieldCheck size={14} /> SECURE ACCESS</span></div>
        <div className="auth-form-wrap">
          <div className="auth-title"><span>{isRegister ? 'GET STARTED' : 'YOUR WORKSPACE AWAITS'}</span><h2>{isRegister ? 'Create your account' : 'Good to see you.'}</h2><p>{isRegister ? 'Set up your student account to report and follow requests.' : 'Sign in to see what needs attention and what’s been fixed.'}</p></div>

          <form className="form-stack" onSubmit={handleSubmit}>
            {isRegister && <label className="field-label">Full name<input name="name" value={form.name} onChange={updateField} placeholder="Your name" autoComplete="name" required minLength={2} maxLength={70} /></label>}
            <label className="field-label">Email address<input name="email" type="email" value={form.email} onChange={updateField} placeholder="you@college.edu" autoComplete="email" required /></label>
            <label className="field-label">Password<input name="password" type="password" value={form.password} onChange={updateField} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 8 : 1} maxLength={72} /></label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="primary-button auth-submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}<ArrowRight size={17} /></button>
          </form>
          <div className="auth-switch">{isRegister ? 'Already have an account?' : 'New to CampusFix?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></div>
          <p className="auth-footnote">By continuing, you agree to use this service responsibly and provide accurate request details.</p>
        </div>
        <div className="auth-panel-bottom"><span>CampusFix · Service desk</span><span>Need help? Contact your campus office.</span></div>
      </section>
    </div>
  );
}
