import { useState } from 'react';
import { api } from './api';

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: { preventDefault(): void }) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isNew) {
        await api('/users/register', 'POST', { name, email, password, role });
      }
      const { token } = await api('/users/login', 'POST', { email, password });
      localStorage.setItem('token', token);
      onLogin();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>{isNew ? 'Create account' : 'Log in'}</h2>
      {isNew && (
        <>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="student">Student</option>
            <option value="provider">Provider</option>
          </select>
        </>
      )}
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait...' : isNew ? 'Register' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'I already have an account' : 'Create an account'}
      </button>
    </form>
  );
}