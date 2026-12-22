import { filterTodos, todosReducer } from 'pages/todo/reducer';
import type { Todo } from 'pages/todo/types';

const base: Todo[] = [
  { id: '1', title: 'Write code', completed: false },
  { id: '2', title: 'Ship it', completed: true }
];

describe('todosReducer', () => {
  it('adds a trimmed todo', () => {
    const next = todosReducer([], { type: 'add', id: 'a', title: '  Buy milk  ' });
    expect(next).toEqual([{ id: 'a', title: 'Buy milk', completed: false }]);
  });

  it.each(['', '   ', '\n\t'])('ignores blank title %j on add and edit', (title) => {
    expect(todosReducer(base, { type: 'add', id: 'x', title })).toBe(base);
    expect(todosReducer(base, { type: 'edit', id: '1', title })).toBe(base);
  });

  it('edits, toggles, deletes and clears completed', () => {
    let s = todosReducer(base, { type: 'edit', id: '1', title: 'Write tests' });
    s = todosReducer(s, { type: 'toggle', id: '1' });
    expect(s[0]).toEqual({ id: '1', title: 'Write tests', completed: true });
    s = todosReducer(s, { type: 'delete', id: '2' });
    expect(s).toHaveLength(1);
    expect(todosReducer(s, { type: 'clearCompleted' })).toEqual([]);
  });
});

describe('filterTodos', () => {
  it('filters by status', () => {
    expect(filterTodos(base, 'all')).toHaveLength(2);
    expect(filterTodos(base, 'active').map((t) => t.id)).toEqual(['1']);
    expect(filterTodos(base, 'completed').map((t) => t.id)).toEqual(['2']);
  });
});
