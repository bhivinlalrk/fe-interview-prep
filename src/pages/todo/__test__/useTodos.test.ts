import { act, renderHook } from '@testing-library/react';
import { useTodos } from 'pages/todo/useTodos';

describe('useTodos', () => {
  it('keeps action callbacks stable across renders, so memoised rows can skip re-rendering', () => {
    const { result } = renderHook(() => useTodos());
    const first = result.current;

    act(() => first.add('Write tests'));
    act(() => result.current.setFilter('active'));

    const keys = ['add', 'edit', 'toggle', 'remove', 'clearCompleted'] as const;
    keys.forEach((key) => expect(result.current[key]).toBe(first[key]));
  });
});
