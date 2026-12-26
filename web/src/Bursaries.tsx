import { useEffect, useState } from 'react';
import { api } from './api';

type Bursary = { _id: string; title: string; description: string; amount: number; deadline: string };

export default function Bursaries({ role }: { role: string }) {
  const [items, setItems] = useState<Bursary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let ignore = false;
    api(`/bursaries?page=${page}&search=${encodeURIComponent(search)}`)
      .then((data) => {
        if (ignore) return;
        setItems(data.items);
        setTotal(data.total);
        setError('');
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [page, search]);

  async function apply(bursaryId: string) {
    try {
      await api('/applications', 'POST', { bursaryId });
      setMessage('Application sent');
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  const pages = Math.max(1, Math.ceil(total / 10));

  return (
    <section>
      <h2>Bursaries</h2>
      <input
        placeholder="Search by title"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />
      {message && <p>{message}</p>}
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && items.length === 0 && <p>No bursaries found.</p>}
      {items.map((bursary) => (
        <article key={bursary._id}>
          <h3>{bursary.title}</h3>
          <p>{bursary.description}</p>
          <p>Amount: KES {bursary.amount.toLocaleString()}</p>
          <p>Deadline: {new Date(bursary.deadline).toLocaleDateString()}</p>
          {role === 'student' && <button onClick={() => apply(bursary._id)}>Apply</button>}
        </article>
      ))}
      <p>Page {page} of {pages}</p>
      <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>{' '}
      <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
    </section>
  );
}