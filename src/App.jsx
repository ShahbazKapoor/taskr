import { useEffect } from 'react';
import { useTodo } from './context/TodoContext';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import FilterBar from './components/FilterBar';

function Header() {
  const { theme, toggleTheme, stats } = useTodo();

  return (
    <header className="app-header">
      <div className="header-left">
        <h1 className="app-title">
          <span className="title-serif">Task</span>
          <span className="title-accent">r</span>
        </h1>
        <p className="app-sub">
          {stats.total === 0
            ? 'Nothing yet'
            : `${stats.active} of ${stats.total} remaining`}
        </p>
      </div>

      <button
        className="theme-toggle"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </button>

      <style>{`
        .app-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 28px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--border);
        }
        .header-left { display: flex; flex-direction: column; gap: 2px; }
        .app-title {
          font-family: var(--font-display);
          font-size: 36px;
          font-weight: 400;
          line-height: 1;
          letter-spacing: -0.02em;
          color: var(--text-primary);
        }
        .title-serif { font-style: italic; }
        .title-accent {
          font-style: normal;
          color: var(--accent);
        }
        .app-sub {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-muted);
          letter-spacing: 0.04em;
          padding-left: 2px;
        }
        .theme-toggle {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          padding: 9px;
          cursor: pointer;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition);
          min-width: 40px;
          min-height: 40px;
        }
        .theme-toggle:hover {
          border-color: var(--accent);
          color: var(--accent);
          background: var(--accent-dim);
        }
        .theme-toggle svg { width: 17px; height: 17px; }

        @media (max-width: 480px) {
          .app-title { font-size: 28px; }
          .app-header { margin-bottom: 20px; padding-bottom: 16px; }
        }
      `}</style>
    </header>
  );
}

function ProgressBar() {
  const { stats } = useTodo();
  const pct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  if (stats.total === 0) return null;

  return (
    <div className="progress-container">
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="progress-label">{pct}%</span>

      <style>{`
        .progress-container {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
        }
        .progress-track {
          flex: 1;
          height: 3px;
          background: var(--border);
          border-radius: 2px;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--accent) 0%, #a060ff 100%);
          border-radius: 2px;
          transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .progress-label {
          font-size: 11px;
          color: var(--text-muted);
          font-family: var(--font-mono);
          width: 32px;
          text-align: right;
          flex-shrink: 0;
          letter-spacing: 0.04em;
        }
      `}</style>
    </div>
  );
}

export default function App() {
  const { theme } = useTodo();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="app-shell">
      <main className="app-main">
        <Header />
        <TodoForm />
        <FilterBar />
        <ProgressBar />
        <TodoList />
      </main>

      <footer className="app-footer">
        <span>Taskr — Built with React + dnd-kit</span>
        <span>Data persisted in localStorage</span>
      </footer>

      <style>{`
        .app-shell {
          width: 100%;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          background: var(--bg);
          padding: 0 24px;
          transition: background var(--transition);
        }
        .app-main {
          width: 100%;
          max-width: 620px;
          padding: 48px 0 32px;
          flex: 1;
        }
        .app-footer {
          width: 100%;
          max-width: 620px;
          display: flex;
          justify-content: space-between;
          padding: 16px 0 24px;
          font-size: 11px;
          color: var(--text-muted);
          font-family: var(--font-mono);
          letter-spacing: 0.04em;
          border-top: 1px solid var(--border);
        }
        @media (max-width: 768px) {
          .app-shell { padding: 0 16px; }
          .app-main { padding: 28px 0 24px; }
        }
        @media (max-width: 480px) {
          .app-shell { padding: 0 12px; }
          .app-main { padding: 20px 0 20px; }
          .app-footer { flex-direction: column; gap: 4px; font-size: 10px; }
        }
      `}</style>
    </div>
  );
}

/* ─── Icons ─── */
function SunIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.22 4.22l1.41 1.41M14.36 14.36l1.42 1.42M4.22 15.78l1.41-1.41M14.36 5.64l1.42-1.42"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none">
      <path d="M17 12A7 7 0 118 3a5 5 0 009 9z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  );
}
