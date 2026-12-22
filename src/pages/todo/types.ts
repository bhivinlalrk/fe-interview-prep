import type { InferType } from 'yup';
import type { todoFilterSchema, todoSchema } from 'pages/todo/schemas';

/** Derived from the schemas that also validate what's read back from localStorage. */
export type Todo = InferType<typeof todoSchema>;
export type TodoFilter = InferType<typeof todoFilterSchema>;

export type TodoAction =
  | { type: 'add'; id: string; title: string }
  | { type: 'edit'; id: string; title: string }
  | { type: 'toggle'; id: string }
  | { type: 'delete'; id: string }
  | { type: 'clearCompleted' };
