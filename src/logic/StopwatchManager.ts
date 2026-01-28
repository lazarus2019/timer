/**
 * Stopwatch manager - handles stopwatch-specific logic
 * Manages Normal and Lap modes
 */

import { TimerEngine } from './TimerEngine';
import type { Record, RecordMode, TimerState } from '../types';

type ModeChangeCallback = (mode: RecordMode) => void;
type RecordsChangeCallback = (records: Record[]) => void;

export type StopwatchMode = 'normal' | 'lap';

export class StopwatchManager {
  private engine: TimerEngine;
  private mode: StopwatchMode = 'normal';
  private records: Record[] = [];
  private modeChangeCallbacks: ModeChangeCallback[] = [];
  private recordsChangeCallbacks: RecordsChangeCallback[] = [];

  constructor() {
    this.engine = new TimerEngine();
  }

  /**
   * Subscribe to mode changes
   */
  onModeChange(callback: ModeChangeCallback): () => void {
    this.modeChangeCallbacks.push(callback);
    return () => {
      this.modeChangeCallbacks = this.modeChangeCallbacks.filter(
        (cb) => cb !== callback,
      );
    };
  }

  /**
   * Subscribe to records changes
   */
  onRecordsChange(callback: RecordsChangeCallback): () => void {
    this.recordsChangeCallbacks.push(callback);
    return () => {
      this.recordsChangeCallbacks = this.recordsChangeCallbacks.filter(
        (cb) => cb !== callback,
      );
    };
  }

  /**
   * Subscribe to timer state changes
   */
  onStateChange(callback: (state: TimerState) => void): () => void {
    return this.engine.onStateChange((snapshot) => {
      callback(snapshot.state);
    });
  }

  /**
   * Subscribe to elapsed time updates
   */
  onElapsedChange(callback: (elapsed: number) => void): () => void {
    return this.engine.onTick(callback);
  }

  /**
   * Start the stopwatch
   */
  start(): void {
    this.engine.start();
  }

  /**
   * Pause the stopwatch
   */
  pause(): void {
    this.engine.pause();
  }

  /**
   * Resume from pause
   */
  resume(): void {
    this.engine.resume();
  }

  /**
   * Stop the stopwatch
   * - Normal mode: saves the record and keeps state
   * - Lap mode: saves the lap and resets for next lap
   */
  stop(): void {
    const currentElapsed = this.engine.getElapsed();
    const recordMode: RecordMode = this.mode === 'lap' ? 'lap' : 'normal';

    // Save the record
    const newRecord: Record = {
      id: this._generateId(),
      duration: Math.round(currentElapsed),
      mode: recordMode,
      createdAt: Date.now(),
    };

    this.records.push(newRecord);
    this._notifyRecordsChange();

    // Stop the timer
    this.engine.stop();

    // In lap mode: auto-reset and start next lap
    if (this.mode === 'lap') {
      this.engine.reset();
      this.engine.start();
    }
  }

  /**
   * Reset the stopwatch
   */
  reset(): void {
    this.engine.reset();
  }

  /**
   * Switch between normal and lap modes
   */
  setMode(mode: StopwatchMode): void {
    if (this.mode === mode) {
      return;
    }

    // Cannot switch modes while running
    const state = this.engine.getState();
    if (state === 'running') {
      return;
    }

    this.mode = mode;
    this._notifyModeChange();
  }

  /**
   * Get current mode
   */
  getMode(): StopwatchMode {
    return this.mode;
  }

  /**
   * Get current elapsed time
   */
  getElapsed(): number {
    return this.engine.getElapsed();
  }

  /**
   * Get current state
   */
  getState(): TimerState {
    return this.engine.getState();
  }

  /**
   * Get all records
   */
  getRecords(): Record[] {
    return [...this.records];
  }

  /**
   * Delete a specific record
   */
  deleteRecord(recordId: string): void {
    this.records = this.records.filter((r) => r.id !== recordId);
    this._notifyRecordsChange();
  }

  /**
   * Clear all records
   */
  clearRecords(): void {
    this.records = [];
    this._notifyRecordsChange();
  }

  /**
   * Private: Generate unique record ID
   */
  private _generateId(): string {
    return `record_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Private: Notify mode change subscribers
   */
  private _notifyModeChange(): void {
    const recordMode: RecordMode = this.mode === 'lap' ? 'lap' : 'normal';
    this.modeChangeCallbacks.forEach((cb) => cb(recordMode));
  }

  /**
   * Private: Notify records change subscribers
   */
  private _notifyRecordsChange(): void {
    this.recordsChangeCallbacks.forEach((cb) => cb(this.getRecords()));
  }
}
