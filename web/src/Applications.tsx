import { useEffect, useState } from 'react';
import { api } from './api';

type Application = {
  _id: string;
  status: string;
  bursaryId: { title: string } | null;
  studentId: { name: string; email: string } | string;
};

export default function Applications({ role }: { role: string }) {
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function load() {
    api('/applications')
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function decide(id: string, status: string) {
    try {
      await api(`/applications/${id}`, 'PATCH', { status });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <section>
      <h2>{role === 'student' ? 'My applications' : 'Applications received'}</h2>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && items.length === 0 && <p>No applications yet.</p>}
      {items.map((item) => (
        <article key={item._id}>
          <h3>{item.bursaryId?.title ?? 'Bursary removed'}</h3>
          {typeof item.studentId === 'object' && item.studentId && (
            <p>{item.studentId.name} ({item.studentId.email})</p>
          )}
          <p>Status: <strong>{item.status}</strong></p>
          {role === 'provider' && (
            <>
              <button onClick={() => decide(item._id, 'accepted')}>Accept</button>{' '}
              <button onClick={() => decide(item._id, 'rejected')}>Reject</button>
            </>
          )}
        </article>
      ))}
    </section>
  );
}