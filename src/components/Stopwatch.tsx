import { useStopwatch } from '../hooks/useStopwatch';
import { TimeDisplay } from './TimeDisplay';
import { ControlButtons } from './ControlButtons';
import { ModeSelector } from './ModeSelector';
import { RecordsList } from './RecordsList';
import '../styles/Stopwatch.css';

export function Stopwatch() {
  const {
    state,
    elapsed,
    mode,
    records,
    start,
    pause,
    resume,
    stop,
    reset,
    setMode,
    deleteRecord,
    clearRecords,
  } = useStopwatch();

  const isRunning = state === 'running';

  return (
    <div className="stopwatch">
      <div className="stopwatch__header">
        <h1 className="stopwatch__title">Stopwatch</h1>
        <p className="stopwatch__subtitle">
          {mode === 'lap'
            ? 'Lap Mode - Auto-reset after stop'
            : 'Normal Mode - Manual records'}
        </p>
      </div>

      <TimeDisplay
        elapsed={elapsed}
        label={mode === 'lap' ? 'Current Lap' : 'Elapsed Time'}
      />

      <ModeSelector mode={mode} onModeChange={setMode} disabled={isRunning} />

      <ControlButtons
        state={state}
        onStart={start}
        onPause={pause}
        onResume={resume}
        onStop={stop}
        onReset={reset}
      />

      <RecordsList
        records={records}
        onDeleteRecord={deleteRecord}
        onClearAll={clearRecords}
      />
    </div>
  );
}
