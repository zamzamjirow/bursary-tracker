import { useEffect, useState } from 'react';
import { api } from './api';
import Login from './Login';

type User = { sub: string; role: string };

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem('token'));

  function loadUser() {
    api('/users/me')
      .then(setUser)
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (localStorage.getItem('token')) loadUser();
  }, []);

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  return (
    <main>
      <h1>Bursary Tracker</h1>
      {loading ? (
        <p>Loading...</p>
      ) : user ? (
        <>
          <p>You are logged in as a {user.role}.</p>
          <button onClick={logout}>Log out</button>
        </>
      ) : (
        <Login onLogin={loadUser} />
      )}
    </main>
  );
}