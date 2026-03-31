import { useTodo } from '../context/TodoContext';

const FILTERS = [
  { value: 'all',       label: 'All' },
  { value: 'active',    label: 'Active' },
  { value: 'completed', label: 'Done' },
];

const SORTS = [
  { value: 'manual',   label: 'Manual' },
  { value: 'priority', label: 'Priority' },
  { value: 'dueDate',  label: 'Due Date' },
  { value: 'created',  label: 'Newest' },
];

const PRIORITY_FILTERS = [
  { value: 'all',    label: 'All',    color: null },
  { value: 'high',   label: 'High',   color: 'var(--priority-high)' },
  { value: 'medium', label: 'Med',    color: 'var(--priority-medium)' },
  { value: 'low',    label: 'Low',    color: 'var(--priority-low)' },
];

export default function FilterBar() {
  const {
    filter, setFilter,
    search, setSearch,
    sortBy, setSortBy,
    priorityFilter, setPriorityFilter,
    stats, clearCompleted,
  } = useTodo();

  return (
    <div className="filter-bar">
      {/* Search */}
      <div className="search-wrapper">
        <svg className="search-icon" viewBox="0 0 16 16" fill="none">
          <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M10 10l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <input
          type="search"
          className="search-input"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search tasks"
        />
        {search && (
          <button className="search-clear" onClick={() => setSearch('')} aria-label="Clear search">×</button>
        )}
      </div>

      {/* Status filters */}
      <nav className="filter-tabs" role="tablist" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            role="tab"
            aria-selected={filter === f.value}
            className={`filter-tab ${filter === f.value ? 'active' : ''}`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
            {f.value === 'active' && stats.active > 0 && (
              <span className="tab-count">{stats.active}</span>
            )}
            {f.value === 'completed' && stats.completed > 0 && (
              <span className="tab-count">{stats.completed}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Sort — styled select */}
      <div className="sort-row">
        <svg className="sort-icon" viewBox="0 0 16 16" fill="none">
          <path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort tasks by"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {/* Priority filter */}
      <div className="priority-filter-row">
        <span className="priority-filter-label">Priority</span>
        <div className="priority-filter-pills">
          {PRIORITY_FILTERS.map((p) => (
            <button
              key={p.value}
              className={`pf-pill ${priorityFilter === p.value ? 'active' : ''} ${p.value === 'all' ? 'pf-all' : ''}`}
              style={{ '--pc': p.color || 'var(--text-secondary)' }}
              onClick={() => setPriorityFilter(p.value)}
              aria-pressed={priorityFilter === p.value}
            >
              {p.color && <span className="pf-dot" />}
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      {stats.total > 0 && (
        <div className="stats-row">
          <span className="stat-text">
            {stats.active} left
            {stats.overdue > 0 && <span className="stat-overdue"> · {stats.overdue} overdue</span>}
          </span>
          {stats.completed > 0 && (
            <button className="clear-btn" onClick={clearCompleted}>Clear completed</button>
          )}
        </div>
      )}

      <style>{`
        .filter-bar {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }

        /* ── Search ── */
        .search-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        .search-icon {
          position: absolute; left: 12px;
          width: 14px; height: 14px;
          color: var(--text-muted);
          pointer-events: none;
          flex-shrink: 0;
        }
        .search-input {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          padding: 9px 34px;
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text-primary);
          outline: none;
          transition: border-color var(--transition);
        }
        .search-input::placeholder { color: var(--text-muted); }
        .search-input:focus { border-color: var(--accent); }
        .search-input::-webkit-search-cancel-button { display: none; }
        .search-clear {
          position: absolute; right: 10px;
          background: none; border: none;
          color: var(--text-muted); cursor: pointer;
          font-size: 18px; line-height: 1;
          padding: 4px; border-radius: 3px;
          transition: color var(--transition);
        }
        .search-clear:hover { color: var(--text-primary); }

        /* ── Filter tabs — full width, equal columns ── */
        .filter-tabs {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 4px;
          background: var(--surface-2);
          border-radius: var(--radius-md);
          padding: 4px;
        }
        .filter-tab {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 7px 8px;
          border: none;
          border-radius: var(--radius-sm);
          background: transparent;
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition);
          letter-spacing: 0.03em;
          white-space: nowrap;
        }
        .filter-tab:hover { color: var(--text-primary); }
        .filter-tab.active {
          background: var(--surface);
          color: var(--text-primary);
          box-shadow: var(--shadow-sm);
        }
        .tab-count {
          background: var(--accent-dim);
          color: var(--accent);
          border-radius: 10px;
          padding: 1px 6px;
          font-size: 10px;
          font-weight: 500;
        }
        .filter-tab.active .tab-count {
          background: var(--accent);
          color: white;
        }

        /* ── Sort ── */
        .sort-row {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          padding: 8px 12px;
        }
        .sort-icon {
          width: 14px; height: 14px;
          color: var(--text-muted);
          flex-shrink: 0;
        }
        .sort-select {
          flex: 1;
          background: transparent;
          border: none;
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-secondary);
          cursor: pointer;
          outline: none;
          appearance: auto;
        }

        /* ── Priority filter ── */
        .priority-filter-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .priority-filter-label {
          font-family: var(--font-mono);
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
          flex-shrink: 0;
        }
        .priority-filter-pills {
          display: flex;
          gap: 5px;
          flex: 1;
        }
        .pf-pill {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 5px 8px;
          border-radius: 20px;
          border: 1px solid var(--border);
          background: transparent;
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition);
          letter-spacing: 0.04em;
          white-space: nowrap;
        }
        .pf-pill:hover { border-color: var(--pc); color: var(--pc); }
        .pf-pill.active {
          border-color: var(--pc);
          color: var(--pc);
          background: color-mix(in srgb, var(--pc) 12%, transparent);
        }
        .pf-all.active {
          border-color: var(--accent);
          color: var(--accent);
          background: var(--accent-dim);
        }
        .pf-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: var(--pc);
          flex-shrink: 0;
        }

        /* ── Stats ── */
        .stats-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2px;
          flex-wrap: wrap;
          gap: 6px;
        }
        .stat-text { font-size: 11px; color: var(--text-muted); letter-spacing: 0.03em; }
        .stat-overdue { color: var(--priority-high); }
        .clear-btn {
          background: none; border: none;
          font-family: var(--font-mono);
          font-size: 11px; color: var(--text-muted);
          cursor: pointer; transition: color var(--transition);
          letter-spacing: 0.03em;
          text-decoration: underline;
          text-underline-offset: 2px;
          text-decoration-color: transparent;
        }
        .clear-btn:hover { color: var(--priority-high); text-decoration-color: var(--priority-high); }

        /* ── Mobile fixes ── */
        @media (max-width: 480px) {
          .search-input { font-size: 16px; } /* prevent iOS zoom */
          .priority-filter-row { flex-wrap: wrap; }
          .priority-filter-pills { flex: unset; width: 100%; }
        }
      `}</style>
    </div>
  );
}
