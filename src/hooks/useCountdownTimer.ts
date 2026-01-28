import { useState, useEffect, useRef } from 'react';
import { CountdownTimer } from '../logic/CountdownTimer';
import type { TimerState } from '../types';

export function useCountdownTimer() {
  const timerRef = useRef<CountdownTimer | null>(null);
  const [state, setState] = useState<TimerState>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDurationState] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Initialize timer on mount
  useEffect(() => {
    if (timerRef.current) return;

    const timer = new CountdownTimer();
    timerRef.current = timer;

    // Subscribe to changes
    const unsubscribeState = timer.onStateChange((newState) => {
      setState(newState);
    });

    const unsubscribeElapsed = timer.onElapsedChange((newElapsed) => {
      setElapsed(newElapsed);
      setRemaining(timer.getRemaining());
    });

    const unsubscribeFinish = timer.onFinish(() => {
      setIsFinished(true);
    });

    return () => {
      unsubscribeState();
      unsubscribeElapsed();
      unsubscribeFinish();
    };
  }, []);

  const timer = timerRef.current!;

  return {
    state,
    elapsed,
    duration,
    remaining,
    isFinished,
    setDuration: (ms: number) => {
      timer.setDuration(ms);
      setDurationState(ms);
      setRemaining(ms);
      setIsFinished(false);
    },
    start: () => timer.start(),
    pause: () => timer.pause(),
    resume: () => timer.resume(),
    stop: () => timer.stop(),
    reset: () => {
      timer.reset();
      setRemaining(timer.getDuration());
      setIsFinished(false);
    },
  };
}
