import { act, renderHook } from '@testing-library/react';
import { usePersistentState } from 'common/hooks/usePersistentState';

const isNumber = (v: unknown): v is number => typeof v === 'number';

describe('usePersistentState', () => {
  it('writes changes to localStorage and restores them on the next mount', () => {
    const first = renderHook(() => usePersistentState('count', 0, isNumber));
    act(() => first.result.current[1](5));
    expect(localStorage.getItem('count')).toBe('5');
    first.unmount();

    const second = renderHook(() => usePersistentState('count', 0, isNumber));
    expect(second.result.current[0]).toBe(5);
  });

  it('falls back to the initial value when stored data is invalid', () => {
    localStorage.setItem('count', '"not a number"');
    const { result } = renderHook(() => usePersistentState('count', 7, isNumber));
    expect(result.current[0]).toBe(7);
  });

  it('falls back to the initial value when stored JSON is corrupt', () => {
    localStorage.setItem('count', '{oops');
    const { result } = renderHook(() => usePersistentState('count', 1, isNumber));
    expect(result.current[0]).toBe(1);
  });
});
