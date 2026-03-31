import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { useState } from 'react';
import { useTodo } from '../context/TodoContext';
import TodoItem from './TodoItem';

export default function TodoList() {
  const { sortedAndFiltered, reorderTodos, todos, sortBy, search, filter } = useTodo();
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = ({ active }) => setActiveId(active.id);

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null);
    if (!over || active.id === over.id) return;
    if (sortBy !== 'manual') return; // only reorder in manual mode

    const allIds = todos.map(t => t.id);
    const oldIdx = allIds.indexOf(active.id);
    const newIdx = allIds.indexOf(over.id);
    if (oldIdx === -1 || newIdx === -1) return;
    reorderTodos(arrayMove([...todos], oldIdx, newIdx));
  };

  const activeItem = activeId ? todos.find(t => t.id === activeId) : null;

  const isEmpty = sortedAndFiltered.length === 0;

  return (
    <div className="todo-list-wrapper">
      {sortBy !== 'manual' && (
        <div className="sort-notice">
          Sorted by <strong>{sortBy}</strong> — switch to Manual to drag & drop
        </div>
      )}

      {isEmpty && (
        <div className="empty-state">
          <div className="empty-icon">
            {search ? '🔍' : filter === 'completed' ? '✓' : '○'}
          </div>
          <p className="empty-title">
            {search
              ? `No tasks match "${search}"`
              : filter === 'completed'
              ? 'No completed tasks yet'
              : filter === 'active'
              ? 'No active tasks'
              : 'No tasks yet. Start by adding one above.'}
          </p>
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sortedAndFiltered.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {sortedAndFiltered.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
        </SortableContext>

        <DragOverlay dropAnimation={{ duration: 150, easing: 'ease' }}>
          {activeItem ? (
            <div style={{
              background: 'var(--surface)',
              border: '1px solid var(--accent)',
              borderRadius: 'var(--radius-md)',
              padding: '12px',
              boxShadow: 'var(--shadow-lg)',
              fontSize: '14px',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
            }}>
              {activeItem.title}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <style>{`
        .todo-list-wrapper { position: relative; }

        .sort-notice {
          font-size: 11px;
          color: var(--text-muted);
          letter-spacing: 0.04em;
          margin-bottom: 10px;
          padding: 6px 10px;
          background: var(--surface);
          border: 1px dashed var(--border);
          border-radius: var(--radius-sm);
          text-align: center;
        }
        .sort-notice strong { color: var(--text-secondary); }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
          animation: fadeIn 0.3s ease;
        }
        .empty-icon {
          font-size: 36px;
          margin-bottom: 14px;
          opacity: 0.3;
          line-height: 1;
        }
        .empty-title {
          font-size: 13px;
          color: var(--text-muted);
          font-family: var(--font-mono);
          letter-spacing: 0.03em;
          line-height: 1.6;
        }
      `}</style>
    </div>
  );
}
