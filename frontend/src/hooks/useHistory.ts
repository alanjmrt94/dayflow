import { useCallback, useRef } from "react";

const MAX = 60;

/** Undo/redo stack of deep-cloned snapshots. */
export function useHistory<T>() {
  const undoStack = useRef<T[]>([]);
  const redoStack = useRef<T[]>([]);

  const push = useCallback((snapshot: T) => {
    undoStack.current.push(structuredClone(snapshot));
    if (undoStack.current.length > MAX) {
      undoStack.current.shift();
    }
    redoStack.current = [];
  }, []);

  const undo = useCallback((current: T): T | null => {
    const prev = undoStack.current.pop();
    if (!prev) return null;
    redoStack.current.push(structuredClone(current));
    return prev;
  }, []);

  const redo = useCallback((current: T): T | null => {
    const next = redoStack.current.pop();
    if (!next) return null;
    undoStack.current.push(structuredClone(current));
    return next;
  }, []);

  const clear = useCallback(() => {
    undoStack.current = [];
    redoStack.current = [];
  }, []);

  const canUndo = () => undoStack.current.length > 0;
  const canRedo = () => redoStack.current.length > 0;

  return { push, undo, redo, clear, canUndo, canRedo };
}
