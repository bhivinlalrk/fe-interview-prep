import { renderHook } from '@testing-library/react';
import { useStableValue } from 'common/hooks/useStableValue';

describe('useStableValue', () => {
  it('keeps the previous object while the key is unchanged', () => {
    const { result, rerender } = renderHook(({ v }) => useStableValue(v, JSON.stringify(v)), { initialProps: { v: { a: 1 } } });
    const first = result.current;
    rerender({ v: { a: 1 } });
    expect(result.current).toBe(first);
    rerender({ v: { a: 2 } });
    expect(result.current).toEqual({ a: 2 });
  });
});
