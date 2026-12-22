import { act, renderHook } from '@testing-library/react';
import { useDebouncedValue } from 'common/hooks/useDebouncedValue';

describe('useDebouncedValue', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('only emits the last value after the delay', () => {
    const { result, rerender } = renderHook(({ v }) => useDebouncedValue(v, 300), { initialProps: { v: 'r' } });
    rerender({ v: 're' });
    act(() => { vi.advanceTimersByTime(200); });
    rerender({ v: 'rea' });
    act(() => { vi.advanceTimersByTime(299); });
    expect(result.current).toBe('r');
    act(() => { vi.advanceTimersByTime(1); });
    expect(result.current).toBe('rea');
  });
});
