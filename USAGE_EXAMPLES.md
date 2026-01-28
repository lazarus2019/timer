# Timer & Stopwatch App - Usage Examples

This document demonstrates how to use the core modules without any React dependencies.

## Example 1: Using TimerEngine directly

```typescript
import { TimerEngine } from './logic/TimerEngine';

const engine = new TimerEngine();

// Subscribe to state changes
engine.onStateChange((snapshot) => {
  console.log('State changed:', snapshot);
});

// Subscribe to time updates
engine.onTick((elapsed) => {
  console.log('Elapsed:', elapsed);
});

// Control the timer
engine.start();
// ... after some time
engine.pause();
engine.resume();
engine.stop();
engine.reset();

const currentElapsed = engine.getElapsed();
const currentState = engine.getState();
console.log(`Timer: ${currentElapsed}ms, State: ${currentState}`);
```

## Example 2: Using StopwatchManager with Normal Mode

```typescript
import { StopwatchManager } from './logic/StopwatchManager';

const stopwatch = new StopwatchManager();

// Subscribe to changes
stopwatch.onStateChange((state) => {
  console.log('State:', state);
});

stopwatch.onElapsedChange((elapsed) => {
  console.log('Elapsed:', elapsed);
});

stopwatch.onRecordsChange((records) => {
  console.log('Records updated:', records);
});

// Set mode (default is 'normal')
stopwatch.setMode('normal');

// Normal mode workflow
stopwatch.start();
// ... user stops after 5 seconds
stopwatch.stop(); // Saves record, stays stopped

// User wants to start again - creates new record
stopwatch.start();
// ... user stops after 3 seconds
stopwatch.stop(); // Saves another record

const records = stopwatch.getRecords();
console.log('All records:', records);

// Delete specific record
if (records.length > 0) {
  stopwatch.deleteRecord(records[0].id);
}

// Clear all records
stopwatch.clearRecords();
```

## Example 3: Using StopwatchManager with Lap Mode

```typescript
import { StopwatchManager } from './logic/StopwatchManager';

const stopwatch = new StopwatchManager();

stopwatch.onRecordsChange((records) => {
  console.log('Laps:', records);
});

// Set to lap mode
stopwatch.setMode('lap');

// Lap mode workflow
stopwatch.start(); // Start lap 1
// ... after 2 seconds
stopwatch.stop(); // Saves lap 1, auto-resets, auto-starts lap 2

// ... after 2 more seconds
stopwatch.stop(); // Saves lap 2, auto-resets, auto-starts lap 3

// ... after 2 more seconds
stopwatch.stop(); // Saves lap 3, auto-resets, auto-starts lap 4

// Manually pause/resume
stopwatch.pause();
stopwatch.resume();
stopwatch.stop(); // Saves lap 4

const laps = stopwatch.getRecords();
console.log('All laps:', laps);
// Example output:
// [
//   { id: 'record_...', duration: 2000, mode: 'lap', createdAt: 1234567890 },
//   { id: 'record_...', duration: 2000, mode: 'lap', createdAt: 1234567891 },
//   { id: 'record_...', duration: 2000, mode: 'lap', createdAt: 1234567892 },
//   { id: 'record_...', duration: 2000, mode: 'lap', createdAt: 1234567893 },
// ]
```

## Example 4: Using CountdownTimer

```typescript
import { CountdownTimer } from './logic/CountdownTimer';

const timer = new CountdownTimer();

// Subscribe to events
timer.onStateChange((state) => {
  console.log('Timer state:', state);
});

timer.onElapsedChange((elapsed) => {
  console.log('Elapsed:', elapsed);
  console.log('Remaining:', timer.getRemaining());
});

timer.onFinish(() => {
  console.log('Timer finished! Time is up!');
});

// Set 10 seconds countdown
const tenSeconds = 10 * 1000; // milliseconds
timer.setDuration(tenSeconds);

// Start countdown
timer.start();
// ... after 5 seconds
timer.pause();
// ... user resumes
timer.resume();
// ... when timer reaches zero, onFinish is triggered

// You can also stop manually before timer finishes
timer.stop();
timer.reset();
```

## Example 5: Mode switching (with restrictions)

```typescript
import { StopwatchManager } from './logic/StopwatchManager';

const stopwatch = new StopwatchManager();

stopwatch.setMode('normal');
console.log('Mode:', stopwatch.getMode()); // 'normal'

stopwatch.start();
// Cannot switch mode while running!
stopwatch.setMode('lap'); // No effect

stopwatch.pause();
// Can switch mode while paused
stopwatch.setMode('lap');
console.log('Mode:', stopwatch.getMode()); // 'lap'

stopwatch.resume();
// Cannot switch mode while running
stopwatch.setMode('normal'); // No effect

stopwatch.stop();
// Can switch mode after stopping
stopwatch.setMode('normal');
console.log('Mode:', stopwatch.getMode()); // 'normal'
```

## Example 6: Record structure

```typescript
import { StopwatchManager } from './logic/StopwatchManager';

const stopwatch = new StopwatchManager();

stopwatch.setMode('normal');
stopwatch.start();
// ... 1 minute and 30 seconds later
stopwatch.stop();

const records = stopwatch.getRecords();
const record = records[0];

console.log('Record:', {
  id: record.id, // 'record_1234567890_abc123xyz'
  duration: record.duration, // 90000 (milliseconds)
  mode: record.mode, // 'normal'
  createdAt: record.createdAt, // 1234567890 (timestamp)
});

// Format for display: MM:SS.mmm
// 90000 ms = 1 minute, 30 seconds, 0 milliseconds = "01:30.000"
```

## Example 7: State validation

```typescript
import { StopwatchManager } from './logic/StopwatchManager';

const stopwatch = new StopwatchManager();

// Valid transitions
console.log('Initial state:', stopwatch.getState()); // 'idle'

stopwatch.start();
console.log('After start:', stopwatch.getState()); // 'running'

stopwatch.pause();
console.log('After pause:', stopwatch.getState()); // 'paused'

stopwatch.resume();
console.log('After resume:', stopwatch.getState()); // 'running'

stopwatch.stop();
console.log('After stop:', stopwatch.getState()); // 'stopped'

stopwatch.reset();
console.log('After reset:', stopwatch.getState()); // 'idle'

// Invalid transitions are silently ignored
stopwatch.pause(); // No effect - already idle
console.log('State after invalid pause:', stopwatch.getState()); // 'idle'

stopwatch.resume(); // No effect - not paused
console.log('State after invalid resume:', stopwatch.getState()); // 'idle'
```

## Using with React Hooks

In a React app, use the provided hooks instead:

```typescript
import { useStopwatch } from './hooks/useStopwatch';

function MyComponent() {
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

  return (
    // Your JSX here
  );
}
```

The hooks handle all the subscription management and React state updates automatically.
