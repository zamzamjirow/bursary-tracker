import { useEffect, useState } from 'react';
import { api } from './api';
import Applications from './Applications';
import Bursaries from './Bursaries';
import Login from './Login';
import PostBursary from './PostBursary';

type User = { sub: string; role: string };

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem('token'));
  const [screen, setScreen] = useState('bursaries');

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
    setScreen('bursaries');
  }

  return (
    <main>
      <h1>Bursary Tracker</h1>
      {loading ? (
        <p>Loading...</p>
      ) : user ? (
        <>
          <p>You are logged in as a {user.role}.</p>
          <nav>
            <button onClick={() => setScreen('bursaries')}>Bursaries</button>{' '}
            <button onClick={() => setScreen('applications')}>Applications</button>{' '}
            {user.role === 'provider' && (
              <>
                <button onClick={() => setScreen('post')}>Post</button>{' '}
              </>
            )}
            <button onClick={logout}>Log out</button>
          </nav>
          {screen === 'bursaries' && <Bursaries role={user.role} />}
          {screen === 'applications' && <Applications role={user.role} />}
          {screen === 'post' && <PostBursary onPosted={() => setScreen('bursaries')} />}
        </>
      ) : (
        <Login onLogin={loadUser} />
      )}
    </main>
  );
}