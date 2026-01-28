# Quick Start Guide

## Installation & Setup

```bash
# Navigate to project directory
cd /home/thaison/workspace/Per/timer

# Install dependencies
bun install

# Start development server
bun run dev
```

The app will be available at `http://localhost:5173`

## Available Commands

```bash
# Development server with hot reload
bun run dev

# Build for production
bun run build

# Preview production build
bun run preview

# Lint code
bun run lint
```

## Using the App

### Stopwatch - Normal Mode

1. Click **Start** to begin timing
2. Click **Pause** to pause the timer
3. Click **Resume** to continue
4. Click **Stop** to save the elapsed time as a record
5. Click **Start Again** to time another event (creates a new record)
6. View all records in the Records list below
7. Delete individual records or clear all

### Stopwatch - Lap Mode

1. Switch to **Lap Mode** using the mode selector (only when idle/stopped)
2. Click **Start** to begin recording the first lap
3. Click **Stop** to save the lap time and automatically start the next lap
4. Repeat step 3 for each lap
5. All laps are automatically recorded
6. View all laps in the Records list

### Timer (Countdown)

_Note: Full countdown timer UI is ready in hooks/components_

To use programmatically:

```typescript
import { useCountdownTimer } from './hooks/useCountdownTimer';

function TimerComponent() {
  const { setDuration, start, remaining, isFinished } = useCountdownTimer();

  // Set 5 minute countdown
  setDuration(5 * 60 * 1000);

  return (
    // Your UI here
  );
}
```

## Project Structure

```
src/
├── logic/              # Core business logic (independent of React)
├── hooks/              # React integration layer
├── components/         # UI components
├── styles/             # Component styles
├── utils/              # Helper functions
├── types/              # TypeScript definitions
└── App.tsx             # Root component
```

## Key Files to Understand

1. **logic/TimerEngine.ts** - Core timing engine (start here!)
2. **logic/StopwatchManager.ts** - Stopwatch mode logic
3. **hooks/useStopwatch.ts** - React hook for stopwatch
4. **components/Stopwatch.tsx** - Main UI component

## Time Format

Times are displayed in **MM:SS.mmm** format:

```
00:00.000 = 0 seconds
00:05.500 = 5 seconds, 500 milliseconds
01:23.456 = 1 minute, 23 seconds, 456 milliseconds
```

## Common Tasks

### Add a new feature to the stopwatch

1. Add logic to `logic/StopwatchManager.ts`
2. Update the hook if needed: `hooks/useStopwatch.ts`
3. Add UI in `components/Stopwatch.tsx` or create new component
4. Add styles in `styles/`

### Customize styling

- Global styles: `src/index.css`, `src/App.css`
- Component styles: `src/styles/*.css`

### Add persistence (localStorage)

Update `hooks/useStopwatch.ts` to save/load records:

```typescript
// Save records
useEffect(() => {
  localStorage.setItem('stopwatch-records', JSON.stringify(records));
}, [records]);

// Load records on mount
useEffect(() => {
  const saved = localStorage.getItem('stopwatch-records');
  if (saved) {
    // Restore records
  }
}, []);
```

## Troubleshooting

### App not starting?

```bash
bun install  # Reinstall dependencies
bun run dev  # Try again
```

### Styling looks wrong?

Check that all CSS files in `src/styles/` are being imported in components.

### TypeScript errors?

```bash
bun run build  # Full type check
```

## Browser Support

- Chrome 51+
- Firefox 44+
- Safari 13+
- Edge 51+

Requires support for `performance.now()` and `requestAnimationFrame`.

## Performance Tips

1. Records are stored in memory - for a production app, add persistence
2. The timer has microsecond precision but displays millisecond precision
3. State updates use subscriptions (efficient!) not global state managers

## Next Steps

1. Run `bun run dev` to start the app
2. Try both Normal and Lap modes
3. Read `ARCHITECTURE.md` for deep dive
4. Check `USAGE_EXAMPLES.md` for code patterns
5. Customize and extend as needed!

---

**Need help?** Check the ARCHITECTURE.md and USAGE_EXAMPLES.md files for detailed documentation and examples.
