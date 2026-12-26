import { useState } from 'react';
import { api } from './api';

export default function PostBursary({ onPosted }: { onPosted: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: { preventDefault(): void }) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/bursaries', 'POST', { title, description, amount: Number(amount), deadline });
      onPosted();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>Post a bursary</h2>
      <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
      <input type="number" min="1" placeholder="Amount (KES)" value={amount} onChange={(e) => setAmount(e.target.value)} required />
      <label>Deadline</label>
      <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? 'Saving...' : 'Post bursary'}</button>
    </form>
  );
}