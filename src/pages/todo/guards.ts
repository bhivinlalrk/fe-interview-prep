import { guardFor } from 'common/schema';
import { todoFilterSchema, todoListSchema } from 'pages/todo/schemas';

export const isTodoList = guardFor(todoListSchema);
export const isTodoFilter = guardFor(todoFilterSchema);
