import type { TimerState } from '../types';
import '../styles/ControlButtons.css';

interface ControlButtonsProps {
  state: TimerState;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onReset: () => void;
}

export function ControlButtons({
  state,
  onStart,
  onPause,
  onResume,
  onStop,
  onReset,
}: ControlButtonsProps) {
  return (
    <div className="control-buttons">
      {(state === 'idle' || state === 'stopped') && (
        <button className="button button--primary" onClick={onStart}>
          Start
        </button>
      )}

      {state === 'running' && (
        <>
          <button className="button button--secondary" onClick={onPause}>
            Pause
          </button>
          <button className="button button--danger" onClick={onStop}>
            Stop
          </button>
        </>
      )}

      {state === 'paused' && (
        <>
          <button className="button button--primary" onClick={onResume}>
            Resume
          </button>
          <button className="button button--danger" onClick={onStop}>
            Stop
          </button>
        </>
      )}

      {state === 'stopped' && (
        <>
          <button className="button button--tertiary" onClick={onReset}>
            Reset
          </button>
          <button className="button button--primary" onClick={onStart}>
            Start Again
          </button>
        </>
      )}
    </div>
  );
}
