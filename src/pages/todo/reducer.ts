import type { Todo, TodoAction, TodoFilter } from 'pages/todo/types';

/** Pure state transitions. Blank titles are ignored here, so every caller gets the rule. */
export const todosReducer = (todos: Todo[], action: TodoAction): Todo[] => {
  switch (action.type) {
    case 'add': {
      const title = action.title.trim();
      if (!title) return todos;
      return [...todos, { id: action.id, title, completed: false }];
    }
    case 'edit': {
      const title = action.title.trim();
      if (!title) return todos;
      return todos.map((t) => (t.id === action.id ? { ...t, title } : t));
    }
    case 'toggle':
      return todos.map((t) => (t.id === action.id ? { ...t, completed: !t.completed } : t));
    case 'delete':
      return todos.filter((t) => t.id !== action.id);
    case 'clearCompleted':
      return todos.filter((t) => !t.completed);
    default:
      return todos;
  }
};

export const filterTodos = (todos: Todo[], filter: TodoFilter): Todo[] => {
  if (filter === 'active') return todos.filter((t) => !t.completed);
  if (filter === 'completed') return todos.filter((t) => t.completed);
  return todos;
};
