import { isRecord } from 'common/types';
import type { Todo, TodoFilter } from 'pages/todo/types';

const isTodo = (value: unknown): value is Todo => (
  isRecord(value)
  && typeof value.id === 'string'
  && typeof value.title === 'string'
  && typeof value.completed === 'boolean'
);

export const isTodoList = (value: unknown): value is Todo[] => (
  Array.isArray(value) && value.every(isTodo)
);

export const isTodoFilter = (value: unknown): value is TodoFilter => (
  value === 'all' || value === 'active' || value === 'completed'
);
