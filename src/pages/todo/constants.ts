import type { TodoFilter } from 'pages/todo/types';

export const STORAGE_KEYS = {
  todos: 'q1.todos',
  filter: 'q1.filter'
} as const;

export const FILTERS: readonly { value: TodoFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' }
] as const;
