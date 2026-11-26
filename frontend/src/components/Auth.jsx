import { useState } from 'react';
import { api } from '../services/api.js';
import { Brand, ErrorMessage } from './Common.jsx';

export default function Auth({ demoEnabled, onSession }) {
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function authenticate(action) {
    setBusy(true);
    setError('');
    try {
      onSession(await action());
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    authenticate(() => registering ? api.register(data) : api.login(data));
  }

  return <main className="auth-screen">
    <section className="card auth-card">
      <Brand />
      <h1>{registering ? 'Create your account' : 'Sign in'}</h1>
      <form className="form-stack" onSubmit={submit}>
        {registering && <label>Name<input name="name" autoComplete="name" maxLength={60} required /></label>}
        <label>Username<input autoComplete="username" name="handle" maxLength={24} required
          pattern={registering ? '[a-zA-Z0-9_]{3,24}' : undefined}
          title={registering ? '3–24 letters, numbers or underscores' : undefined} /></label>
        <label>Password<input name="password" type="password" maxLength={72} minLength={registering ? 8 : undefined}
          autoComplete={registering ? 'new-password' : 'current-password'} required /></label>
        <ErrorMessage message={error} />
        <button className="primary" disabled={busy}>{registering ? 'Sign up' : 'Sign in'}</button>
      </form>
      <button className="text-button" disabled={busy} onClick={() => { setRegistering(!registering); setError(''); }}>
        {registering ? 'Already have an account? Sign in' : 'New to Loopline? Sign up'}
      </button>
      {demoEnabled && <button className="outline" disabled={busy} onClick={() => authenticate(api.demo)}>Try the demo</button>}
    </section>
  </main>;
}
