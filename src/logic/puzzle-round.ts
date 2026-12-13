import type { Puzzle } from './puzzle';
import type { RoundSummary } from './round';

export type PlaceOutcome = 'correct' | 'wrong' | 'ignored';

/**
 * One puzzle run: stopwatch (pausable) plus the filled cells. A value is correct when it equals the cell's
 * solution – the solution is unique by construction (every blank follows from the others by propagation),
 * so equal values are interchangeable and no valid alternative can be rejected.
 */
export class PuzzleRound {
  readonly filled = new Map<number, number>();
  mistakes = 0;
  private startAt: number | null = null;
  private pausedAt: number | null = null;
  private endAt: number | null = null;

  constructor(readonly puzzle: Puzzle) {}

  get blanks(): number {
    return this.puzzle.cells.filter((c) => c.blank).length;
  }

  get done(): boolean {
    return this.filled.size >= this.blanks;
  }

  get active(): boolean {
    return this.startAt !== null && this.endAt === null && this.pausedAt === null;
  }

  begin(now: number) {
    this.startAt = now;
  }

  pause(now: number) {
    if (this.startAt !== null && this.endAt === null && this.pausedAt === null) this.pausedAt = now;
  }

  resume(now: number) {
    if (this.pausedAt === null || this.startAt === null) return;
    this.startAt += now - this.pausedAt;
    this.pausedAt = null;
  }

  elapsed(now: number): number {
    if (this.startAt === null) return 0;
    return (this.endAt ?? this.pausedAt ?? now) - this.startAt;
  }

  place(cell: number, value: number, now: number): PlaceOutcome {
    const c = this.puzzle.cells[cell];
    if (!this.active || !c?.blank || this.filled.has(cell)) return 'ignored';
    if (value !== c.value) {
      this.mistakes++;
      return 'wrong';
    }
    this.filled.set(cell, value);
    if (this.done) this.endAt = now;
    return 'correct';
  }

  summary(): RoundSummary {
    const n = this.blanks;
    return { count: n, totalMs: this.elapsed(0), inTime: n, wrong: this.mistakes };
  }
}
