# Architecture Diagrams

## Overall Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     React Components                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │  Stopwatch   │  │ TimeDisplay  │  │  ControlButtons      │   │
│  └──────┬───────┘  └──────────────┘  └──────────────────────┘   │
│         │                                                         │
│  ┌──────────────────────┐  ┌──────────────┐  ┌─────────────────┐ │
│  │ ModeSelector         │  │ RecordsList  │  │                 │ │
│  └──────────────────────┘  └──────────────┘  │                 │ │
│                                               │                 │ │
└───────────────────────────────────────────────────────────────┘
         │                                       │
         └───────────────────┬───────────────────┘
                            │
                    Hooks Layer (React Integration)
              ┌─────────────────────────────────┐
              │  useStopwatch()  │  useCountdownTimer() │
              └─────────────────────────────────┘
                            │
                  ┌─────────┴──────────┐
                  │                    │
        ┌─────────────────┐  ┌──────────────────┐
        │ StopwatchManager│  │ CountdownTimer   │
        └────────┬────────┘  └──────────┬───────┘
                 │                      │
                 └──────────┬───────────┘
                            │
                  ┌─────────────────────┐
                  │   TimerEngine       │
                  │  (Core Logic)       │
                  └─────────────────────┘
                            │
                  ┌─────────────────────┐
                  │  performance.now()  │
                  │ requestAnimationFrame│
                  └─────────────────────┘
```

## State Diagram

```
                    ┌──────────────┐
                    │    IDLE      │
                    └──────┬───────┘
                           │ start()
                           │
                    ┌──────▼───────┐
                    │   RUNNING    │
                    └──────┬───────┘
                           │ pause()
                           │
                    ┌──────▼───────┐
                    │   PAUSED     │
                    └──────┬───────┘
                         ┌─┴─┐
              resume()  ┌─┘   └─┐  stop()
                        │       │
                   RUNNING   STOPPED
                        │       │
                        └─┬─┬─┬─┘
                     reset()|stop()
                          │ │
                          └─┴──→ IDLE
```

## Data Flow - Normal Mode

```
User Interaction              State Change              Store Data
─────────────────             ────────────              ──────────

┌─────────┐
│  START  │─────────┐
└─────────┘         │
                    │  TimerEngine.start()
                    ├────────────────►┌──────────┐
                    │                 │ RUNNING  │
                    │                 └──────────┘
                    │
┌─────────┐         │
│  PAUSE  │─────────┤──► Pause timing
└─────────┘         │     │
                    │     └────────────►┌──────────┐
                    │                   │ PAUSED   │
                    │                   └──────────┘
                    │
┌─────────┐         │
│ RESUME  │─────────┤──► Resume timing
└─────────┘         │     │
                    │     └────────────►┌──────────┐
                    │                   │ RUNNING  │
                    │                   └──────────┘
                    │
┌─────────┐         │
│  STOP   │─────────┤──► Stop & Save Record
└─────────┘         │
                    ├────────────────►┌──────────┐     ┌──────────┐
                    │                 │ STOPPED  │────►│ RECORDS  │
                    │                 └──────────┘     └──────────┘
                    │
┌─────────┐         │
│ RESET   │─────────┤──► Reset to initial state
└─────────┘         │
                    └────────────────►┌──────────┐
                                      │ IDLE     │
                                      └──────────┘
```

## Data Flow - Lap Mode

```
User Interaction              State Change              Store Data
─────────────────             ────────────              ──────────

┌──────────┐
│  START   │─────────┐
│ (Lap 1)  │         │
└──────────┘         │
                     │  TimerEngine.start()
                     ├────────────────►┌──────────┐
                     │                 │ RUNNING  │
                     │                 └──────────┘
                     │
┌──────────┐         │
│  STOP    │─────────┤──► Stop, Save Lap, Auto-reset, Auto-start
│ (Lap 1)  │         │
└──────────┘         │     ┌──────────────────────────┐
                     │     │                          │
                     ├─────┴──────────┬───────────────┤
                     │                │               │
        Save to Records     Reset     Auto-start Lap 2
             │              │              │
             ▼              ▼              ▼
         ┌──────────┐  ┌──────────┐  ┌──────────┐
         │ LAP 1    │  │ IDLE     │  │ RUNNING  │
         │ (saved)  │  │          │  │(Lap 2)   │
         └──────────┘  └──────────┘  └──────────┘

┌──────────┐
│  STOP    │─────────┐
│ (Lap 2)  │         │
└──────────┘         │     (Same process repeats...)
                     │
                     └────► LAP 2 saved, LAP 3 starts
```

## Component Hierarchy

```
App
│
└── Stopwatch
    │
    ├── TimeDisplay
    │   └── formatTime()
    │
    ├── ModeSelector
    │   ├── onModeChange()
    │   └── disabled (when running)
    │
    ├── ControlButtons
    │   ├── onStart()
    │   ├── onPause()
    │   ├── onResume()
    │   ├── onStop()
    │   └── onReset()
    │
    └── RecordsList
        ├── Record Item (for each record)
        │   ├── onDeleteRecord()
        │   └── formatTime()
        │
        └── onClearAll()
```

## Data Structure

```typescript
// Record (stored in memory)
{
  id: "record_1234567890_abc123xyz",      // unique ID
  duration: 90000,                         // milliseconds
  mode: "normal" | "lap",                  // record type
  createdAt: 1234567890123                // timestamp
}

// State Machine
state: "idle" | "running" | "paused" | "stopped"

// Timing calculation
elapsed = pausedTime + (performance.now() - startTime)
```

## Timing Accuracy

```
Traditional setInterval approach (❌ DRIFT):
┌────────────┬────────────┬────────────┬────────────┬────────────┐
│ 1000ms     │ 1010ms     │ 1020ms     │ 1030ms     │ 1040ms     │
│ (target)   │ (delayed)  │ (delayed)  │ (delayed)  │ (delayed)  │
└────────────┴────────────┴────────────┴────────────┴────────────┘
Cumulative drift → 50ms lost over 5 intervals

Our approach with performance.now() (✓ ACCURATE):
┌────────────┬────────────┬────────────┬────────────┬────────────┐
│ exact      │ exact      │ exact      │ exact      │ exact      │
│ microsecond│ microsecond│ microsecond│ microsecond│ microsecond│
└────────────┴────────────┴────────────┴────────────┴────────────┘
No drift - uses wall-clock time measurement
```

## Subscription Model

```
┌──────────────────┐
│   TimerEngine    │
└────────┬─────────┘
         │ maintains list of callbacks
         │
    ┌────┴────┐
    │          │
    ▼          ▼
  onStateChange callbacks  onTick callbacks
    │                      │
    ├─ Hook updates        ├─ Hook updates
    ├─ Component renders   └─ Component renders
    │
    ✓ Only affected components re-render
    ✓ Efficient state synchronization
```

## Memory Model

```
Manager Object (1 instance per app)
├─ TimerEngine
│  ├─ state: 'idle' | 'running' | 'paused' | 'stopped'
│  ├─ elapsed: number
│  ├─ stateChangeCallbacks: array
│  └─ tickCallbacks: array
│
└─ Records: array
   ├─ { id, duration, mode, createdAt }
   ├─ { id, duration, mode, createdAt }
   └─ ...

✓ Minimal memory footprint
✓ No external state managers
✓ Easy to persist to localStorage/database
```
