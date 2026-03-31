import { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTodo } from '../context/TodoContext';

const PRIORITY_META = {
  high:   { label: 'High',   color: 'var(--priority-high)',   bg: 'var(--priority-high-bg)' },
  medium: { label: 'Med',    color: 'var(--priority-medium)', bg: 'var(--priority-medium-bg)' },
  low:    { label: 'Low',    color: 'var(--priority-low)',    bg: 'var(--priority-low-bg)' },
};

function formatDueDate(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date(); today.setHours(0,0,0,0);
  const diff = Math.round((date - today) / 86400000);
  if (diff === 0) return { label: 'Today', overdue: false };
  if (diff === 1) return { label: 'Tomorrow', overdue: false };
  if (diff === -1) return { label: 'Yesterday', overdue: true };
  if (diff < 0) return { label: `${Math.abs(diff)}d ago`, overdue: true };
  if (diff < 7) return { label: `In ${diff}d`, overdue: false };
  return {
    label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    overdue: false,
  };
}

export default function TodoItem({ todo }) {
  const { toggleTodo, deleteTodo, updateTodo } = useTodo();
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editPriority, setEditPriority] = useState(todo.priority);
  const [editDue, setEditDue] = useState(todo.dueDate);
  const [showEditPanel, setShowEditPanel] = useState(false);
  const editRef = useRef(null);

  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging,
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : 'auto',
  };

  useEffect(() => {
    if (editing) editRef.current?.focus();
  }, [editing]);

  const saveEdit = () => {
    if (editTitle.trim()) {
      updateTodo(todo.id, {
        title: editTitle.trim(),
        priority: editPriority,
        dueDate: editDue,
      });
    }
    setEditing(false);
    setShowEditPanel(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') {
      setEditing(false);
      setEditTitle(todo.title);
    }
  };

  const dueMeta = formatDueDate(todo.dueDate);
  const p = PRIORITY_META[todo.priority] || PRIORITY_META.medium;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`todo-item ${todo.completed ? 'is-completed' : ''} ${isDragging ? 'is-dragging' : ''}`}
    >
      {/* Priority stripe */}
      <div className="priority-stripe" style={{ background: p.color }} />

      {/* Drag handle */}
      <button
        className="drag-handle"
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        tabIndex={-1}
      >
        <DragIcon />
      </button>

      {/* Checkbox */}
      <button
        className={`checkbox ${todo.completed ? 'checked' : ''}`}
        onClick={() => toggleTodo(todo.id)}
        aria-label={todo.completed ? 'Mark incomplete' : 'Mark complete'}
        aria-checked={todo.completed}
        role="checkbox"
      >
        {todo.completed && <CheckIcon />}
      </button>

      {/* Content */}
      <div className="item-content">
        {editing ? (
          <input
            ref={editRef}
            className="edit-input"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={saveEdit}
            onKeyDown={handleKeyDown}
            maxLength={200}
          />
        ) : (
          <span
            className="item-title"
            onDoubleClick={() => setEditing(true)}
            title="Double-click to edit"
          >
            {todo.title}
          </span>
        )}

        {/* Metadata chips */}
        <div className="item-meta">
          {/* Priority badge */}
          <span
            className="meta-chip priority-chip"
            style={{ color: p.color, background: p.bg }}
          >
            <span
              className="chip-dot"
              style={{ background: p.color }}
            />
            {p.label}
          </span>

          {/* Due date */}
          {dueMeta && (
            <span
              className={`meta-chip due-chip ${dueMeta.overdue && !todo.completed ? 'overdue' : ''}`}
            >
              <CalendarIcon />
              {dueMeta.label}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="item-actions">
        <button
          className="action-btn edit-btn"
          onClick={() => setShowEditPanel(!showEditPanel)}
          aria-label="Edit task"
          title="Edit"
        >
          <EditIcon />
        </button>
        <button
          className="action-btn delete-btn"
          onClick={() => deleteTodo(todo.id)}
          aria-label="Delete task"
          title="Delete"
        >
          <TrashIcon />
        </button>
      </div>

      {/* Inline edit panel */}
      {showEditPanel && (
        <div className="edit-panel">
          <div className="edit-panel-row">
            <input
              className="edit-panel-input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Task title..."
              autoFocus
            />
          </div>
          <div className="edit-panel-controls">
            <div className="edit-priority-group">
              {Object.entries(PRIORITY_META).map(([k, pm]) => (
                <button
                  key={k}
                  type="button"
                  className={`epill ${editPriority === k ? 'active' : ''}`}
                  style={{ '--pc': pm.color }}
                  onClick={() => setEditPriority(k)}
                >
                  <span className="epill-dot" />
                  {pm.label}
                </button>
              ))}
            </div>
            <input
              type="date"
              className="edit-date"
              value={editDue}
              onChange={(e) => setEditDue(e.target.value)}
            />
            <button className="save-btn" onClick={saveEdit}>Save</button>
            <button
              className="cancel-btn"
              onClick={() => {
                setShowEditPanel(false);
                setEditTitle(todo.title);
                setEditPriority(todo.priority);
                setEditDue(todo.dueDate);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <style>{`
        .todo-item {
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          padding: 12px 12px 12px 10px;
          margin-bottom: 6px;
          animation: fadeSlideIn 0.2s ease;
          transition: border-color var(--transition), box-shadow var(--transition), opacity var(--transition);
          overflow: hidden;
        }
        .todo-item:hover {
          border-color: var(--border-hover);
          box-shadow: var(--shadow-sm);
        }
        .todo-item.is-completed { opacity: 0.55; }
        .todo-item.is-dragging { box-shadow: var(--shadow-lg); }

        .priority-stripe {
          position: absolute;
          left: 0; top: 0; bottom: 0;
          width: 3px;
          border-radius: var(--radius-md) 0 0 var(--radius-md);
          opacity: 0.7;
        }

        .drag-handle {
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: grab;
          padding: 2px;
          display: flex;
          align-items: center;
          border-radius: 3px;
          flex-shrink: 0;
          margin-top: 1px;
          transition: color var(--transition);
        }
        .drag-handle:hover { color: var(--text-secondary); }
        .drag-handle:active { cursor: grabbing; }

        .checkbox {
          width: 18px; height: 18px;
          border-radius: 5px;
          border: 1.5px solid var(--border-hover);
          background: transparent;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 1px;
          transition: all var(--transition);
        }
        .checkbox:hover { border-color: var(--accent); }
        .checkbox.checked {
          background: var(--accent);
          border-color: var(--accent);
          animation: checkPop 0.2s ease;
        }

        .item-content {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .item-title {
          font-size: 14px;
          line-height: 1.45;
          color: var(--text-primary);
          word-break: break-word;
          transition: color var(--transition);
          cursor: default;
        }
        .is-completed .item-title {
          text-decoration: line-through;
          color: var(--text-muted);
        }
        .edit-input {
          background: var(--surface-2);
          border: 1px solid var(--accent);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 14px;
          padding: 4px 8px;
          outline: none;
          width: 100%;
        }

        .item-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 5px;
        }
        .meta-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 10px;
          letter-spacing: 0.05em;
          padding: 2px 7px;
          border-radius: 10px;
          font-weight: 500;
        }
        .priority-chip { }
        .chip-dot {
          width: 5px; height: 5px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .due-chip {
          background: var(--surface-2);
          color: var(--text-secondary);
        }
        .due-chip svg {
          width: 10px; height: 10px;
        }
        .due-chip.overdue {
          background: var(--priority-high-bg);
          color: var(--priority-high);
        }

        .item-actions {
          display: flex;
          gap: 3px;
          opacity: 0;
          transition: opacity var(--transition);
          flex-shrink: 0;
        }
        .todo-item:hover .item-actions { opacity: 1; }

        /* Always visible on touch devices — no hover available */
        @media (hover: none) {
          .item-actions { opacity: 1; }
        }

        .action-btn {
          background: none;
          border: 1px solid transparent;
          border-radius: var(--radius-sm);
          padding: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition);
          color: var(--text-muted);
          min-width: 30px;
          min-height: 30px;
        }
        .action-btn svg { width: 13px; height: 13px; }
        .edit-btn:hover { color: var(--accent); border-color: var(--accent); background: var(--accent-dim); }
        .delete-btn:hover { color: var(--priority-high); border-color: var(--priority-high); background: var(--priority-high-bg); }

        /* Edit panel */
        .edit-panel {
          position: absolute;
          left: 0; right: 0;
          top: 100%;
          background: var(--surface-2);
          border: 1px solid var(--accent);
          border-top: none;
          border-radius: 0 0 var(--radius-md) var(--radius-md);
          padding: 12px;
          z-index: 10;
          animation: fadeSlideIn 0.15s ease;
          box-shadow: var(--shadow-md);
        }
        .edit-panel-row { margin-bottom: 10px; }
        .edit-panel-input {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 13px;
          padding: 7px 10px;
          outline: none;
          transition: border-color var(--transition);
        }
        .edit-panel-input:focus { border-color: var(--accent); }

        .edit-panel-controls {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
        }
        .edit-priority-group { display: flex; gap: 4px; flex-wrap: wrap; }
        .epill {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px 10px;
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          background: transparent;
          color: var(--text-muted);
          font-family: var(--font-mono);
          font-size: 11px;
          cursor: pointer;
          transition: all var(--transition);
          letter-spacing: 0.04em;
          min-height: 32px;
        }
        .epill:hover { border-color: var(--pc); color: var(--pc); }
        .epill.active { border-color: var(--pc); color: var(--pc); background: color-mix(in srgb, var(--pc) 12%, transparent); }
        .epill-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--pc); flex-shrink: 0; }

        .edit-date {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 11px;
          padding: 6px 8px;
          outline: none;
          color-scheme: dark;
          min-height: 32px;
        }
        [data-theme="light"] .edit-date { color-scheme: light; }
        .edit-date:focus { border-color: var(--accent); }

        .save-btn {
          background: var(--accent);
          color: white;
          border: none;
          border-radius: var(--radius-sm);
          padding: 6px 14px;
          font-family: var(--font-mono);
          font-size: 11px;
          cursor: pointer;
          transition: background var(--transition);
          margin-left: auto;
          min-height: 32px;
        }
        .save-btn:hover { background: var(--accent-hover); }

        .cancel-btn {
          background: none;
          border: 1px solid var(--border);
          color: var(--text-muted);
          border-radius: var(--radius-sm);
          padding: 6px 12px;
          font-family: var(--font-mono);
          font-size: 11px;
          cursor: pointer;
          transition: all var(--transition);
          min-height: 32px;
        }
        .cancel-btn:hover { border-color: var(--text-secondary); color: var(--text-secondary); }

        /* ── Responsive ── */
        @media (max-width: 480px) {
          .todo-item { padding: 12px 10px 12px 10px; gap: 8px; }

          .edit-panel-controls {
            flex-direction: column;
            align-items: stretch;
          }
          .edit-priority-group { width: 100%; }
          .edit-priority-group .epill { flex: 1; justify-content: center; }
          .edit-date { width: 100%; }
          .save-btn { width: 100%; margin-left: 0; justify-content: center; }
          .cancel-btn { width: 100%; justify-content: center; }
        }
      `}</style>
    </div>
  );
}

/* ─── Icons ─────────────────────────────────────── */
function DragIcon() {
  return (
    <svg width="12" height="16" viewBox="0 0 12 16" fill="none">
      <circle cx="4" cy="3"  r="1.5" fill="currentColor"/>
      <circle cx="8" cy="3"  r="1.5" fill="currentColor"/>
      <circle cx="4" cy="8"  r="1.5" fill="currentColor"/>
      <circle cx="8" cy="8"  r="1.5" fill="currentColor"/>
      <circle cx="4" cy="13" r="1.5" fill="currentColor"/>
      <circle cx="8" cy="13" r="1.5" fill="currentColor"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
      <path d="M1.5 5.5l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none">
      <rect x="1" y="2" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.3"/>
      <path d="M1 6h12" stroke="currentColor" strokeWidth="1.3"/>
      <path d="M4 1v2M10 1v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none">
      <path d="M9 2l3 3-7 7H2v-3l7-7z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none">
      <path d="M2 4h10M5 4V2h4v2M11 4l-.7 7.3A1 1 0 019.3 12H4.7a1 1 0 01-1-.7L3 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
