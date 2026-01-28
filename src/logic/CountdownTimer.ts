/**
 * Countdown timer manager - handles timer mode with countdown logic
 */

import { TimerEngine } from './TimerEngine';
import type { TimerState } from '../types';

type OnFinishCallback = () => void;

export class CountdownTimer {
  private engine: TimerEngine;
  private duration: number = 0;
  private onFinishCallbacks: OnFinishCallback[] = [];

  constructor() {
    this.engine = new TimerEngine();

    // Watch for elapsed time updates to detect when timer reaches zero
    this.engine.onTick((elapsed) => {
      if (this.duration > 0 && elapsed >= this.duration) {
        this.finish();
      }
    });
  }

  /**
   * Set the countdown duration
   */
  setDuration(milliseconds: number): void {
    if (this.engine.getState() !== 'idle') {
      return;
    }
    this.duration = Math.max(0, milliseconds);
  }

  /**
   * Get the duration
   */
  getDuration(): number {
    return this.duration;
  }

  /**
   * Get remaining time until timer finishes
   */
  getRemaining(): number {
    const elapsed = this.engine.getElapsed();
    return Math.max(0, this.duration - elapsed);
  }

  /**
   * Subscribe to finish events
   */
  onFinish(callback: OnFinishCallback): () => void {
    this.onFinishCallbacks.push(callback);
    return () => {
      this.onFinishCallbacks = this.onFinishCallbacks.filter(
        (cb) => cb !== callback,
      );
    };
  }

  /**
   * Subscribe to state changes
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
   * Start the countdown
   */
  start(): void {
    if (this.duration <= 0) {
      return;
    }
    this.engine.start();
  }

  /**
   * Pause the countdown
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
   * Stop the countdown
   */
  stop(): void {
    this.engine.stop();
  }

  /**
   * Reset the countdown
   */
  reset(): void {
    this.engine.reset();
  }

  /**
   * Get current state
   */
  getState(): TimerState {
    return this.engine.getState();
  }

  /**
   * Get current elapsed time
   */
  getElapsed(): number {
    return this.engine.getElapsed();
  }

  /**
   * Private: Finish the countdown
   */
  private finish(): void {
    this.engine.stop();
    this.onFinishCallbacks.forEach((cb) => cb());
  }
}
