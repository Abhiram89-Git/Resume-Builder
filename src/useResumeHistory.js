import { useReducer } from 'react';

function reducer(state, action) {
  if (action.type === 'undo') {
    if (!state.past.length) return state;
    return { past: state.past.slice(0, -1), present: state.past.at(-1), future: [state.present, ...state.future].slice(0, 100) };
  }
  if (action.type === 'redo') {
    if (!state.future.length) return state;
    return { past: [...state.past, state.present].slice(-100), present: state.future[0], future: state.future.slice(1) };
  }
  const next = action.update(state.present);
  if (next === state.present) return state;
  return { past: [...state.past, state.present].slice(-100), present: next, future: [] };
}

export default function useResumeHistory(initial) {
  const [history, dispatch] = useReducer(reducer, { past: [], present: initial, future: [] });
  return {
    snapshot: history.present,
    update: update => dispatch({ type: 'update', update }),
    undo: () => dispatch({ type: 'undo' }),
    redo: () => dispatch({ type: 'redo' }),
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
