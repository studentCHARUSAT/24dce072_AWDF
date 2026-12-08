import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }

  function changeField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }

      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      login(result.data.user, result.data.token);
      navigate(result.data.user.role === 'doctor' ? '/doctor' : '/my-appointments', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <p className="eyebrow">CARE, WITHOUT THE WAIT</p>
        <h1>Your health deserves a better time slot.</h1>
        <p>Find a specialist, book a visit, and keep every appointment in one calm place.</p>
        <div className="intro-note"><span className="intro-dot" /> Trusted care, made simple</div>
      </section>
      <section className="panel auth-panel">
        <p className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</p>
        <h2>{mode === 'login' ? 'Sign in to MediSlot' : 'Create your patient account'}</h2>
        <p className="muted">{mode === 'login' ? 'Use your account to manage your care.' : 'Your account gives you a clear view of every visit.'}</p>
        <form className="form-stack" onSubmit={submit}>
          {mode === 'register' && (
            <>
              <label>Full name<input name="name" autoComplete="name" value={form.name} onChange={changeField} required /></label>
              <label>Phone<input name="phone" inputMode="numeric" pattern="\d{10}" maxLength="10" value={form.phone} onChange={changeField} required /></label>
            </>
          )}
          <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={changeField} required /></label>
          <label>Password<input name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={changeField} minLength={mode === 'register' ? 8 : undefined} required /></label>
          {error && <p className="alert" role="alert">{error}</p>}
          <button className="button button-primary full-width" type="submit" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <p className="switch-mode">
          {mode === 'login' ? 'New to MediSlot?' : 'Already have an account?'}{' '}
          <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </section>
    </main>
  );
}
