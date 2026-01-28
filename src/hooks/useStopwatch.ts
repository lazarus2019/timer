import { useState, useEffect, useRef } from 'react';
import { StopwatchManager } from '../logic/StopwatchManager';
import type { StopwatchMode } from '../logic/StopwatchManager';
import type { Record, TimerState } from '../types';

export function useStopwatch() {
  const managerRef = useRef<StopwatchManager | null>(null);
  const [state, setState] = useState<TimerState>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [mode, setMode] = useState<StopwatchMode>('normal');
  const [records, setRecords] = useState<Record[]>([]);

  // Initialize manager on mount
  useEffect(() => {
    if (managerRef.current) return;

    const manager = new StopwatchManager();
    managerRef.current = manager;

    // Subscribe to changes
    const unsubscribeState = manager.onStateChange((newState) => {
      setState(newState);
    });

    const unsubscribeElapsed = manager.onElapsedChange((newElapsed) => {
      setElapsed(newElapsed);
    });

    const unsubscribeMode = manager.onModeChange((newMode) => {
      setMode(newMode === 'lap' ? 'lap' : 'normal');
    });

    const unsubscribeRecords = manager.onRecordsChange((newRecords) => {
      setRecords(newRecords);
    });

    return () => {
      unsubscribeState();
      unsubscribeElapsed();
      unsubscribeMode();
      unsubscribeRecords();
    };
  }, []);

  // Create wrapper functions that safely access the ref using optional chaining
  // These are called from event handlers, so it's safe to access the ref here
  const safeStart = () => managerRef.current?.start();
  const safePause = () => managerRef.current?.pause();
  const safeResume = () => managerRef.current?.resume();
  const safeStop = () => managerRef.current?.stop();
  const safeReset = () => managerRef.current?.reset();
  const safeSetMode = (newMode: StopwatchMode) =>
    managerRef.current?.setMode(newMode);
  const safeDeleteRecord = (recordId: string) =>
    managerRef.current?.deleteRecord(recordId);
  const safeClearRecords = () => managerRef.current?.clearRecords();

  return {
    state,
    elapsed,
    mode,
    records,
    start: safeStart,
    pause: safePause,
    resume: safeResume,
    stop: safeStop,
    reset: safeReset,
    setMode: safeSetMode,
    deleteRecord: safeDeleteRecord,
    clearRecords: safeClearRecords,
  };
}
