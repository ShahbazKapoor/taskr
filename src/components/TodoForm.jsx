import { useState, useRef } from 'react';
import { useTodo } from '../context/TodoContext';

const PRIORITIES = [
  { value: 'high',   label: 'High',   color: 'var(--priority-high)' },
  { value: 'medium', label: 'Med',    color: 'var(--priority-medium)' },
  { value: 'low',    label: 'Low',    color: 'var(--priority-low)' },
];

export default function TodoForm() {
  const { addTodo } = useTodo();
  const [title, setTitle]       = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate]   = useState('');
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      inputRef.current?.focus();
      return;
    }
    addTodo({ title, priority, dueDate });
    setTitle('');
    setDueDate('');
    setPriority('medium');
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className="todo-form" aria-label="Add new task">
      <div className="form-main-row">
        <div className="input-wrapper">
          <span className="input-icon" aria-hidden>+</span>
          <input
            ref={inputRef}
            type="text"
            className="task-input"
            placeholder="Add a new task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={() => setExpanded(true)}
            maxLength={200}
            autoComplete="off"
          />
        </div>
        <button type="submit" className="btn-submit" aria-label="Add task">
          Add
        </button>
      </div>

      {expanded && (
        <div className="form-extra-row">
          {/* Priority */}
          <div className="field-group">
            <label className="field-label">Priority</label>
            <div className="priority-pills">
              {PRIORITIES.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={`priority-pill ${priority === p.value ? 'active' : ''}`}
                  style={{ '--p-color': p.color }}
                  onClick={() => setPriority(p.value)}
                  aria-pressed={priority === p.value}
                >
                  <span className="pill-dot" />
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div className="field-group">
            <label className="field-label" htmlFor="due-date">Due</label>
            <input
              id="due-date"
              type="date"
              className="date-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <button
            type="button"
            className="btn-collapse"
            onClick={() => setExpanded(false)}
            aria-label="Collapse form"
          >
            ↑
          </button>
        </div>
      )}

      <style>{`
        .todo-form {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 14px 14px;
          margin-bottom: 20px;
          box-shadow: var(--shadow-sm);
          transition: border-color var(--transition), box-shadow var(--transition);
          overflow: visible;
        }
        .todo-form:focus-within {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-dim), var(--shadow-sm);
        }

        .form-main-row {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .input-wrapper {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .input-icon {
          font-size: 18px;
          color: var(--text-muted);
          line-height: 1;
          font-family: var(--font-mono);
          font-weight: 300;
          flex-shrink: 0;
          transition: color var(--transition);
        }
        .todo-form:focus-within .input-icon {
          color: var(--accent);
        }
        .task-input {
          flex: 1;
          min-width: 0;
          background: transparent;
          border: none;
          outline: none;
          font-family: var(--font-mono);
          font-size: 14px;
          color: var(--text-primary);
          letter-spacing: 0.01em;
        }
        .task-input::placeholder {
          color: var(--text-muted);
        }

        .btn-submit {
          background: var(--accent);
          color: #fff;
          border: none;
          border-radius: var(--radius-md);
          padding: 8px 16px;
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: background var(--transition), transform var(--transition);
          flex-shrink: 0;
          white-space: nowrap;
          letter-spacing: 0.03em;
        }
        .btn-submit:hover { background: var(--accent-hover); }
        .btn-submit:active { transform: scale(0.97); }

        .form-extra-row {
          display: flex;
          align-items: flex-end;
          gap: 12px;
          margin-top: 14px;
          padding-top: 14px;
          border-top: 1px solid var(--border);
          animation: fadeSlideIn 0.18s ease;
          flex-wrap: wrap;
        }

        .field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .field-label {
          font-family: var(--font-mono);
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
        }

        .priority-pills {
          display: flex;
          gap: 5px;
        }
        .priority-pill {
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 5px 10px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border);
          background: transparent;
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition);
          letter-spacing: 0.04em;
        }
        .priority-pill:hover {
          border-color: var(--p-color);
          color: var(--p-color);
        }
        .priority-pill.active {
          border-color: var(--p-color);
          background: color-mix(in srgb, var(--p-color) 12%, transparent);
          color: var(--p-color);
        }
        .pill-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: var(--p-color);
          flex-shrink: 0;
        }

        .date-input {
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 12px;
          padding: 5px 8px;
          outline: none;
          cursor: pointer;
          transition: border-color var(--transition);
          color-scheme: dark;
        }
        [data-theme="light"] .date-input { color-scheme: light; }
        .date-input:focus { border-color: var(--accent); }

        .btn-collapse {
          background: none;
          border: 1px solid var(--border);
          color: var(--text-muted);
          border-radius: var(--radius-sm);
          padding: 4px 8px;
          font-size: 12px;
          cursor: pointer;
          transition: all var(--transition);
          margin-left: auto;
          align-self: flex-end;
        }
        .btn-collapse:hover { border-color: var(--accent); color: var(--accent); }

        @media (max-width: 480px) {
          .todo-form { padding: 12px; }
          .task-input { font-size: 16px; } /* prevent iOS zoom */
          .btn-submit { padding: 8px 12px; font-size: 12px; }

          .form-extra-row {
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
          }
          .field-group { width: 100%; }
          .priority-pills { width: 100%; }
          .priority-pill { flex: 1; justify-content: center; }
          .date-input { width: 100%; box-sizing: border-box; }
          .btn-collapse { width: 100%; text-align: center; }
        }
      `}</style>
    </form>
  );
}
