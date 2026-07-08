import { useState } from 'react';
import Auth from './components/Auth.jsx';
import Board from './components/Board.jsx';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');

  function handleAuthed(newToken) {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setToken('');
  }

  if (!token) {
    return <Auth onAuthed={handleAuthed} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="wordmark">
          MANIFEST<span className="dot">.</span>
          <span className="tag">v1 dispatch</span>
        </div>
        <div className="topbar-right">
          <button className="logout-btn" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </header>
      <main className="main-area">
        <Board token={token} onLogout={handleLogout} />
      </main>
    </div>
  );
}
