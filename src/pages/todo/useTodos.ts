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

  return {
    todos,
    visibleTodos,
    activeCount,
    completedCount: todos.length - activeCount,
    filter,
    setFilter,
    add: (title: string) => dispatch({ type: 'add', id: crypto.randomUUID(), title }),
    edit: (id: string, title: string) => dispatch({ type: 'edit', id, title }),
    toggle: (id: string) => dispatch({ type: 'toggle', id }),
    remove: (id: string) => dispatch({ type: 'delete', id }),
    clearCompleted: () => dispatch({ type: 'clearCompleted' })
  };
};
