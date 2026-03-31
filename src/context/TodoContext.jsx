import { createContext, useContext, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import useLocalStorage from '../hooks/useLocalStorage';

const TodoContext = createContext(null);

export function TodoProvider({ children }) {
  const [todos, setTodos] = useLocalStorage('taskr_todos_v2', []);
  const [theme, setTheme] = useLocalStorage('taskr_theme', 'dark');
  const [filter, setFilter] = useLocalStorage('taskr_filter', 'all');
  const [search, setSearch] = useLocalStorage('taskr_search', '');
  const [sortBy, setSortBy] = useLocalStorage('taskr_sort', 'manual');
  const [priorityFilter, setPriorityFilter] = useLocalStorage('taskr_priority_filter', 'all');

  // ─── CRUD ────────────────────────────────────────

  const addTodo = useCallback(({ title, priority, dueDate }) => {
    const newTodo = {
      id: uuidv4(),
      title: title.trim(),
      completed: false,
      priority: priority || 'medium',
      dueDate: dueDate || '',
      createdAt: Date.now(),
    };
    setTodos((prev) => [newTodo, ...prev]);
  }, [setTodos]);

  const updateTodo = useCallback((id, changes) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...changes } : t))
    );
  }, [setTodos]);

  const deleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, [setTodos]);

  const toggleTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  }, [setTodos]);

  const reorderTodos = useCallback((newOrder) => {
    setTodos(newOrder);
  }, [setTodos]);

  const clearCompleted = useCallback(() => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  }, [setTodos]);

  // ─── Theme ───────────────────────────────────────

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  // ─── Derived data ────────────────────────────────

  const sortedAndFiltered = useMemo(() => {
    const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

    let result = todos.filter((t) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && !t.completed) ||
        (filter === 'completed' && t.completed);

      const matchesSearch =
        !search ||
        t.title.toLowerCase().includes(search.toLowerCase());

      const matchesPriority =
        priorityFilter === 'all' || t.priority === priorityFilter;

      return matchesFilter && matchesSearch && matchesPriority;
    });

    if (sortBy === 'priority') {
      result = [...result].sort(
        (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      );
    } else if (sortBy === 'dueDate') {
      result = [...result].sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    } else if (sortBy === 'created') {
      result = [...result].sort((a, b) => b.createdAt - a.createdAt);
    }

    return result;
  }, [todos, filter, search, sortBy, priorityFilter]);

  const stats = useMemo(() => ({
    total: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
    overdue: todos.filter((t) => {
      if (!t.dueDate || t.completed) return false;
      return new Date(t.dueDate + 'T00:00:00') < new Date().setHours(0,0,0,0);
    }).length,
  }), [todos]);

  const value = {
    // State
    todos,
    theme,
    filter,
    setFilter,
    search,
    setSearch,
    sortBy,
    setSortBy,
    priorityFilter,
    setPriorityFilter,
    // Actions
    addTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    reorderTodos,
    clearCompleted,
    toggleTheme,
    // Derived
    sortedAndFiltered,
    stats,
  };

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodo() {
  const ctx = useContext(TodoContext);
  if (!ctx) throw new Error('useTodo must be used within <TodoProvider>');
  return ctx;
}
