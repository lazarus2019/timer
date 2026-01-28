# Timer & Stopwatch App

A modern, accurate stopwatch and timer application built with React and TypeScript. Features both Normal and Lap modes with precise time tracking and record management.

## Features

### Stopwatch Functionality

- **Start/Pause/Resume/Stop/Reset** controls
- **Two Operating Modes:**
  - **Normal Mode**: Saves records manually, user controls when to start a new record
  - **Lap Mode**: Auto-resets after each stop, automatically starts the next lap
- **Millisecond Precision**: Uses `performance.now()` for accurate timing with minimal drift
- **Record Management**: Create, view, and delete records with timestamps

### Timer Functionality (Countdown)

- Set custom duration
- Start/Pause/Resume/Stop controls
- Finish callback when timer reaches zero
- Display remaining time

## Architecture

### Core Structure

```
src/
├── logic/              # Business logic (decoupled from UI)
│   ├── TimerEngine.ts      # Core timing engine with state management
│   ├── StopwatchManager.ts # Stopwatch-specific logic & mode handling
│   └── CountdownTimer.ts   # Countdown timer logic
├── hooks/              # React hooks for state management
│   ├── useStopwatch.ts     # Stopwatch hook
│   └── useCountdownTimer.ts # Timer hook
├── components/         # React UI components
│   ├── Stopwatch.tsx       # Main stopwatch component
│   ├── TimeDisplay.tsx     # Time display component
│   ├── ControlButtons.tsx  # Control buttons component
│   ├── ModeSelector.tsx    # Mode selector component
│   └── RecordsList.tsx     # Records list component
├── styles/             # Component-specific styles
├── utils/              # Utility functions
│   └── formatting.ts   # Time formatting utilities
├── types/              # TypeScript type definitions
│   └── index.ts        # Core types
└── App.tsx             # Main app component
```

### Key Design Principles

1. **Separation of Concerns**
   - Timer logic is completely decoupled from React components
   - Business logic lives in `logic/` directory
   - UI components are thin and focused on rendering

2. **State Management**
   - Uses a pull-based subscription model for state changes
   - Core `TimerEngine` manages timing with `performance.now()`
   - React hooks connect the engine to UI components

3. **Timing Accuracy**
   - Uses `performance.now()` instead of `Date.now()` for microsecond precision
   - Implements `requestAnimationFrame` for smooth updates
   - Calculates elapsed time as: `pausedTime + (now - startTime)`

4. **Mode Transitions**
   - **Normal Mode**: Stop saves record, keeps current state
   - **Lap Mode**: Stop saves lap, auto-resets, and auto-starts
   - Cannot switch modes while running

## Types

### Core Types

```typescript
type TimerState = 'idle' | 'running' | 'paused' | 'stopped';
type TimerMode = 'stopwatch' | 'timer';
type RecordMode = 'normal' | 'lap';

interface Record {
  id: string;
  duration: number; // milliseconds
  mode: RecordMode;
  createdAt: number; // timestamp
}

interface TimerSnapshot {
  elapsed: number;
  state: TimerState;
  mode: TimerMode;
}
```

## Components & Hooks

### `TimerEngine`

Core timing engine. Manages time tracking with subscription-based state updates.

**Key Methods:**

- `start()`, `pause()`, `resume()`, `stop()`, `reset()`
- `getElapsed()`, `getState()`, `getSnapshot()`
- `onStateChange(callback)`, `onTick(callback)`

### `StopwatchManager`

Manages stopwatch-specific logic including Normal and Lap modes.

**Key Methods:**

- `start()`, `pause()`, `resume()`, `stop()`, `reset()`
- `setMode(mode)`, `getMode()`
- `getRecords()`, `deleteRecord()`, `clearRecords()`
- `onModeChange()`, `onRecordsChange()`, `onStateChange()`, `onElapsedChange()`

### `CountdownTimer`

Manages countdown timer with finish event.

**Key Methods:**

- `setDuration(ms)`, `getDuration()`
- `getRemaining()`
- `start()`, `pause()`, `resume()`, `stop()`, `reset()`
- `onFinish(callback)`, `onStateChange()`, `onElapsedChange()`

### `useStopwatch` Hook

React hook that manages stopwatch state and provides control methods.

```typescript
const {
  state, // TimerState
  elapsed, // milliseconds
  mode, // 'normal' | 'lap'
  records, // Record[]
  start,
  pause,
  resume,
  stop,
  reset,
  setMode,
  deleteRecord,
  clearRecords,
} = useStopwatch();
```

### `useCountdownTimer` Hook

React hook that manages countdown timer state.

```typescript
const {
  state, // TimerState
  elapsed, // milliseconds
  duration, // milliseconds
  remaining, // milliseconds
  isFinished, // boolean
  setDuration,
  start,
  pause,
  resume,
  stop,
  reset,
} = useCountdownTimer();
```

## UI Components

### `TimeDisplay`

Displays elapsed time in MM:SS.mmm format.

**Props:**

- `elapsed: number` - Elapsed time in milliseconds
- `label?: string` - Optional label

### `ControlButtons`

Displays context-sensitive control buttons based on timer state.

**Props:**

- `state: TimerState` - Current timer state
- `onStart()`, `onPause()`, `onResume()`, `onStop()`, `onReset()`

### `ModeSelector`

Allows switching between Normal and Lap modes.

**Props:**

- `mode: StopwatchMode` - Current mode
- `onModeChange(mode)`
- `disabled?: boolean`

### `RecordsList`

Displays all recorded times with delete functionality.

**Props:**

- `records: Record[]`
- `onDeleteRecord(recordId)`
- `onClearAll()`

## State Transitions

### Valid State Transitions

```
idle → running → paused → running → stopped → idle
idle → running → paused → stopped → idle
idle → running → stopped → idle
```

### Mode-Specific Behavior

**Normal Mode:**

1. User clicks Start → state: running
2. User clicks Stop → saves record, state: stopped
3. User clicks Start Again → creates new record, state: running

**Lap Mode:**

1. User clicks Start → state: running
2. User clicks Stop → saves lap, auto-resets, auto-starts new lap
3. Process repeats automatically

## Time Formatting

All times are displayed in **MM:SS.mmm** format:

- MM: Minutes (00-59)
- SS: Seconds (00-59)
- mmm: Milliseconds (000-999)

Example: `01:23.456` = 1 minute, 23 seconds, 456 milliseconds

## Running the App

```bash
# Install dependencies
bun install

# Start development server
bun run dev

# Build for production
bun run build

# Preview production build
bun run preview

# Lint code
bun run lint
```

## Browser Compatibility

- Chrome/Edge 51+
- Firefox 44+
- Safari 13+
- Requires support for `performance.now()` and `requestAnimationFrame`

## Performance Considerations

1. **Minimal Re-renders**: Uses subscription model to update only affected components
2. **Accurate Timing**: `performance.now()` provides microsecond precision
3. **Memory Efficient**: Records are stored as plain objects, efficiently managed
4. **No setInterval Drift**: Uses `requestAnimationFrame` for consistent updates

## Testing Recommendations

1. **Accuracy**: Verify elapsed time matches actual wall-clock time
2. **Mode Transitions**: Test switching between Normal and Lap modes
3. **Record Management**: Verify records are saved, displayed, and deleted correctly
4. **State Management**: Test all valid state transitions
5. **Performance**: Monitor for memory leaks and re-render counts
