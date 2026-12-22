import { useCallback, useMemo } from 'react';
import { usePersistentState } from 'common/hooks/usePersistentState';
import { STORAGE_KEYS } from 'pages/todo/constants';
import { isTodoFilter, isTodoList } from 'pages/todo/guards';
import { filterTodos, todosReducer } from 'pages/todo/reducer';
import type { Todo, TodoAction, TodoFilter } from 'pages/todo/types';

/** Todo state: persisted list + persisted filter. Derived values are computed, not stored. */
export const useTodos = () => {
  const [todos, setTodos] = usePersistentState<Todo[]>(STORAGE_KEYS.todos, [], isTodoList);
  const [filter, setFilter] = usePersistentState<TodoFilter>(STORAGE_KEYS.filter, 'all', isTodoFilter);

  const dispatch = useCallback((action: TodoAction) => {
    setTodos((prev) => todosReducer(prev, action));
  }, [setTodos]);

  const visibleTodos = useMemo(() => filterTodos(todos, filter), [todos, filter]);
  const activeCount = useMemo(() => todos.filter((t) => !t.completed).length, [todos]);

  // Stable callbacks: TodoItem is memoised, so new function props on every render
  // would make every row re-render on every keystroke.
  const add = useCallback((title: string) => dispatch({ type: 'add', id: crypto.randomUUID(), title }), [dispatch]);
  const edit = useCallback((id: string, title: string) => dispatch({ type: 'edit', id, title }), [dispatch]);
  const toggle = useCallback((id: string) => dispatch({ type: 'toggle', id }), [dispatch]);
  const remove = useCallback((id: string) => dispatch({ type: 'delete', id }), [dispatch]);
  const clearCompleted = useCallback(() => dispatch({ type: 'clearCompleted' }), [dispatch]);

  return {
    todos,
    visibleTodos,
    activeCount,
    completedCount: todos.length - activeCount,
    filter,
    setFilter,
    add,
    edit,
    toggle,
    remove,
    clearCompleted
  };
};
