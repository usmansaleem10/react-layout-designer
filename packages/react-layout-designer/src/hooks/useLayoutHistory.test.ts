import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useLayoutHistory } from './useLayoutHistory.js';

describe('useLayoutHistory', () => {
  it('starts with the initial value and nothing to undo', () => {
    const { result } = renderHook(() => useLayoutHistory(1));
    expect(result.current.value).toBe(1);
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);
  });

  it('accepts a lazy initialiser', () => {
    const { result } = renderHook(() => useLayoutHistory(() => 'lazy'));
    expect(result.current.value).toBe('lazy');
  });

  it('undoes and redoes changes in order', () => {
    const { result } = renderHook(() => useLayoutHistory(0));
    act(() => {
      result.current.set(1);
    });
    act(() => {
      result.current.set(2);
    });
    expect(result.current.past).toEqual([0, 1]);

    act(() => {
      result.current.undo();
    });
    expect(result.current.value).toBe(1);
    expect(result.current.canRedo).toBe(true);

    act(() => {
      result.current.undo();
    });
    act(() => {
      result.current.undo();
    });
    expect(result.current.value).toBe(0);
    expect(result.current.canUndo).toBe(false);

    act(() => {
      result.current.redo();
    });
    act(() => {
      result.current.redo();
    });
    act(() => {
      result.current.redo();
    });
    expect(result.current.value).toBe(2);
    expect(result.current.canRedo).toBe(false);
  });

  it('drops the redo stack when a new change is made', () => {
    const { result } = renderHook(() => useLayoutHistory('a'));
    act(() => {
      result.current.set('b');
    });
    act(() => {
      result.current.undo();
    });
    act(() => {
      result.current.set('c');
    });
    expect(result.current.future).toEqual([]);
    expect(result.current.past).toEqual(['a']);
  });

  it('ignores a set with the same value', () => {
    const value = { n: 1 };
    const { result } = renderHook(() => useLayoutHistory(value));
    act(() => {
      result.current.set(value);
    });
    expect(result.current.canUndo).toBe(false);
  });

  it('merges consecutive changes that share a coalesce key', () => {
    const { result } = renderHook(() => useLayoutHistory(''));
    for (const text of ['H', 'He', 'Hey']) {
      act(() => {
        result.current.set(text, { coalesceKey: 'text:advice' });
      });
    }
    act(() => {
      result.current.set('Hey!', { coalesceKey: 'text:other' });
    });
    expect(result.current.past).toEqual(['', 'Hey']);
    act(() => {
      result.current.undo();
    });
    act(() => {
      result.current.undo();
    });
    expect(result.current.value).toBe('');
  });

  it('starts a new step after undo even with the same coalesce key', () => {
    const { result } = renderHook(() => useLayoutHistory(''));
    act(() => {
      result.current.set('a', { coalesceKey: 'k' });
    });
    act(() => {
      result.current.undo();
    });
    act(() => {
      result.current.set('b', { coalesceKey: 'k' });
    });
    expect(result.current.past).toEqual(['']);
  });

  it('keeps at most `limit` undo steps', () => {
    const { result } = renderHook(() => useLayoutHistory(0, { limit: 2 }));
    for (const n of [1, 2, 3]) {
      act(() => {
        result.current.set(n);
      });
    }
    expect(result.current.past).toEqual([1, 2]);
  });

  it('reset replaces the value and clears history', () => {
    const { result } = renderHook(() => useLayoutHistory(0));
    act(() => {
      result.current.set(1);
    });
    act(() => {
      result.current.reset(10);
    });
    expect(result.current.value).toBe(10);
    expect(result.current.canUndo).toBe(false);
  });
});
