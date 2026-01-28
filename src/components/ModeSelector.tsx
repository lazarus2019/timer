import type { StopwatchMode } from '../logic/StopwatchManager';
import '../styles/ModeSelector.css';

interface ModeSelectorProps {
  mode: StopwatchMode;
  onModeChange: (mode: StopwatchMode) => void;
  disabled?: boolean;
}

export function ModeSelector({
  mode,
  onModeChange,
  disabled = false,
}: ModeSelectorProps) {
  return (
    <div className="mode-selector">
      <button
        className={`mode-selector__button ${mode === 'normal' ? 'mode-selector__button--active' : ''}`}
        onClick={() => onModeChange('normal')}
        disabled={disabled}
      >
        Normal Mode
      </button>
      <button
        className={`mode-selector__button ${mode === 'lap' ? 'mode-selector__button--active' : ''}`}
        onClick={() => onModeChange('lap')}
        disabled={disabled}
      >
        Lap Mode
      </button>
    </div>
  );
}
