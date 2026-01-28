/**
 * Core types and interfaces for the Timer/Stopwatch application
 */

export type TimerState = 'idle' | 'running' | 'paused' | 'stopped';
export type TimerMode = 'stopwatch' | 'timer';
export type RecordMode = 'normal' | 'lap';

export interface Record {
  id: string;
  duration: number; // milliseconds
  mode: RecordMode;
  createdAt: number; // timestamp
}

export interface TimerSnapshot {
  elapsed: number; // milliseconds
  state: TimerState;
  mode: TimerMode;
}

export interface StopwatchConfig {
  initialTime?: number; // milliseconds
}

export interface CountdownConfig {
  duration: number; // milliseconds
  onFinish?: () => void;
}
