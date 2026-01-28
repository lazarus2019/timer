/**
 * Core timer engine - handles time tracking with minimal drift
 * Uses performance.now() for accurate timing
 */

import type { TimerState, TimerSnapshot } from '../types';

type StateChangeCallback = (snapshot: TimerSnapshot) => void;
type TickCallback = (elapsed: number) => void;

export class TimerEngine {
  private state: TimerState = 'idle';
  private elapsed: number = 0;
  private startTime: number = 0;
  private pausedTime: number = 0;
  private animationFrameId: number | null = null;

  private stateChangeCallbacks: StateChangeCallback[] = [];
  private tickCallbacks: TickCallback[] = [];

  /**
   * Subscribe to state changes
   */
  onStateChange(callback: StateChangeCallback): () => void {
    this.stateChangeCallbacks.push(callback);
    return () => {
      this.stateChangeCallbacks = this.stateChangeCallbacks.filter(
        (cb) => cb !== callback,
      );
    };
  }

  /**
   * Subscribe to tick events (for UI updates)
   */
  onTick(callback: TickCallback): () => void {
    this.tickCallbacks.push(callback);
    return () => {
      this.tickCallbacks = this.tickCallbacks.filter((cb) => cb !== callback);
    };
  }

  /**
   * Start the timer
   */
  start(): void {
    if (this.state === 'running') {
      return;
    }

    if (this.state === 'idle' || this.state === 'stopped') {
      this.elapsed = 0;
    }

    this.state = 'running';
    this.startTime = performance.now();
    this.pausedTime = 0;

    this._notifyStateChange();
    this._scheduleNextTick();
  }

  /**
   * Pause the timer
   */
  pause(): void {
    if (this.state !== 'running') {
      return;
    }

    this.pausedTime = this.elapsed;
    this.state = 'paused';
    this._cancelTick();
    this._notifyStateChange();
  }

  /**
   * Resume from pause
   */
  resume(): void {
    if (this.state !== 'paused') {
      return;
    }

    this.state = 'running';
    this.startTime = performance.now();
    this._notifyStateChange();
    this._scheduleNextTick();
  }

  /**
   * Stop the timer (saves elapsed time)
   */
  stop(): void {
    if (this.state === 'idle') {
      return;
    }

    this._cancelTick();
    this.state = 'stopped';
    this._notifyStateChange();
  }

  /**
   * Reset the timer to idle state
   */
  reset(): void {
    this._cancelTick();
    this.elapsed = 0;
    this.state = 'idle';
    this.startTime = 0;
    this.pausedTime = 0;
    this._notifyStateChange();
  }

  /**
   * Get current elapsed time
   */
  getElapsed(): number {
    if (this.state === 'running') {
      const now = performance.now();
      return this.pausedTime + (now - this.startTime);
    }
    return this.elapsed;
  }

  /**
   * Set elapsed time (useful for lap mode reset)
   */
  setElapsed(time: number): void {
    this.elapsed = time;
    this.pausedTime = time;
    this._notifyTick(this.elapsed);
  }

  /**
   * Get current state
   */
  getState(): TimerState {
    return this.state;
  }

  /**
   * Get snapshot of current timer state
   */
  getSnapshot(mode: 'stopwatch' | 'timer'): TimerSnapshot {
    return {
      elapsed: this.getElapsed(),
      state: this.state,
      mode,
    };
  }

  /**
   * Private: Schedule next animation frame tick
   */
  private _scheduleNextTick(): void {
    if (this.animationFrameId !== null) {
      return;
    }

    const tick = () => {
      const elapsed = this.getElapsed();
      this._notifyTick(elapsed);
      this.animationFrameId = requestAnimationFrame(tick);
    };

    this.animationFrameId = requestAnimationFrame(tick);
  }

  /**
   * Private: Cancel animation frame
   */
  private _cancelTick(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Private: Notify state change subscribers
   */
  private _notifyStateChange(): void {
    const snapshot = this.getSnapshot(
      this.state === 'running' ? 'stopwatch' : 'stopwatch',
    );
    this.stateChangeCallbacks.forEach((cb) => cb(snapshot));
  }

  /**
   * Private: Notify tick subscribers
   */
  private _notifyTick(elapsed: number): void {
    this.elapsed = elapsed;
    this.tickCallbacks.forEach((cb) => cb(elapsed));
  }
}
