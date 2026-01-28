import { formatTime } from '../utils/formatting';
import '../styles/TimeDisplay.css';

interface TimeDisplayProps {
  elapsed: number;
  label?: string;
}

export function TimeDisplay({ elapsed, label }: TimeDisplayProps) {
  return (
    <div className="time-display">
      {label && <div className="time-display__label">{label}</div>}
      <div className="time-display__time">{formatTime(elapsed)}</div>
    </div>
  );
}
