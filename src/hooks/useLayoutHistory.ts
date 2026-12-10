import { useCallback, useMemo, useReducer } from 'react';

export interface HistoryChangeMeta {
  /**
   * Consecutive changes with the same coalesce key merge into one undo step,
   * so typing a paragraph is undone in one go rather than letter by letter.
   */
  coalesceKey?: string | undefined;
}

export interface LayoutHistoryControls {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export interface LayoutHistory<T> extends LayoutHistoryControls {
  value: T;
  /** Records a new present value. */
  set: (next: T, meta?: HistoryChangeMeta) => void;
  /** Replaces the value and clears history, e.g. after loading or saving. */
  reset: (next: T) => void;
  past: readonly T[];
  future: readonly T[];
}

export interface UseLayoutHistoryOptions {
  /** Maximum undo steps kept. Defaults to 100. */
  limit?: number;
}

interface State<T> {
  past: T[];
  present: T;
  future: T[];
  lastCoalesceKey: string | undefined;
}

type Action<T> =
  | { type: 'set'; next: T; coalesceKey: string | undefined; limit: number }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset'; next: T };

export function historyReducer<T>(state: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case 'set': {
      if (Object.is(action.next, state.present)) return state;
      const merge =
        action.coalesceKey !== undefined &&
        action.coalesceKey === state.lastCoalesceKey &&
        state.future.length === 0;
      const past = merge ? state.past : [...state.past, state.present].slice(-action.limit);
      return { past, present: action.next, future: [], lastCoalesceKey: action.coalesceKey };
    }
    case 'undo': {
      const previous = state.past.at(-1);
      if (previous === undefined) return state;
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
        lastCoalesceKey: undefined,
      };
    }
    case 'redo': {
      const [next, ...future] = state.future;
      if (next === undefined) return state;
      return {
        past: [...state.past, state.present],
        present: next,
        future,
        lastCoalesceKey: undefined,
      };
    }
    case 'reset':
      return { past: [], present: action.next, future: [], lastCoalesceKey: undefined };
  }
}

/**
 * Undo/redo for any immutable value (designed for layouts). Pass its `set` as the
 * designer's `onChange` and the whole object as `history` to get toolbar buttons and
 * keyboard shortcuts.
 */
export function useLayoutHistory<T>(
  initial: T | (() => T),
  { limit = 100 }: UseLayoutHistoryOptions = {},
): LayoutHistory<T> {
  const [state, dispatch] = useReducer(
    historyReducer<T>,
    initial,
    (init): State<T> => ({
      past: [],
      present: typeof init === 'function' ? (init as () => T)() : init,
      future: [],
      lastCoalesceKey: undefined,
    }),
  );

  const set = useCallback(
    (next: T, meta?: HistoryChangeMeta) => {
      dispatch({ type: 'set', next, coalesceKey: meta?.coalesceKey, limit: Math.max(1, limit) });
    },
    [limit],
  );
  const undo = useCallback(() => {
    dispatch({ type: 'undo' });
  }, []);
  const redo = useCallback(() => {
    dispatch({ type: 'redo' });
  }, []);
  const reset = useCallback((next: T) => {
    dispatch({ type: 'reset', next });
  }, []);

  return useMemo(
    () => ({
      value: state.present,
      set,
      undo,
      redo,
      reset,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      past: state.past,
      future: state.future,
    }),
    [state, set, undo, redo, reset],
  );
}
