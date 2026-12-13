import { describe, expect, it } from 'vitest';
import { clampPuzzleMax, equationHolds, generatePuzzle, PUZZLE_MAXES, solvable, type Puzzle } from '../src/logic/puzzle';
import { PuzzleRound } from '../src/logic/puzzle-round';

/** Small seeded generator so failures are reproducible. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEEDS = 100;

const COMBOS = PUZZLE_MAXES.flatMap((max) => ([1, 2] as const).map((level) => [max, level] as const));

describe.each(COMBOS)('generatePuzzle (max %i, level %i)', (max, level) => {
  const puzzles: Puzzle[] = Array.from({ length: SEEDS }, (_, i) => generatePuzzle(max, level, seeded(i + 1)));

  it('level 1: at most one blank per equation; level 2: at most two, and some equation has two', () => {
    for (const p of puzzles) {
      const perEq = p.eqs.map((e) => [e[0], e[2], e[4]].filter((i) => p.cells[i].blank).length);
      expect(p.level).toBe(level);
      expect(Math.max(...perEq)).toBeLessThanOrEqual(level);
      if (level === 2) expect(perEq).toContain(2);
    }
  });

  it('every equation holds and every number is within 1..max', () => {
    for (const p of puzzles) {
      for (const eq of p.eqs) expect(equationHolds(p, eq)).toBe(true);
      for (const c of p.cells.filter((c) => c.kind === 'num')) {
        expect(c.value).toBeGreaterThanOrEqual(1);
        expect(c.value).toBeLessThanOrEqual(max);
      }
    }
  });

  it('fits the 9×9 lattice and has several equations and blanks', () => {
    for (const p of puzzles) {
      expect(p.rows).toBeLessThanOrEqual(9);
      expect(p.cols).toBeLessThanOrEqual(9);
      expect(p.eqs.length).toBeGreaterThanOrEqual(2);
      expect(p.cells.filter((c) => c.blank).length).toBeGreaterThanOrEqual(3);
    }
    // Normal puzzles are well filled (the relaxed fallbacks must stay rare).
    expect(puzzles.filter((p) => p.eqs.length >= 5).length).toBeGreaterThan(SEEDS * 0.9);
  });

  it('is solvable by propagation: the blanks follow from the given numbers', () => {
    for (const p of puzzles) {
      const blanks = new Set(p.cells.flatMap((c, i) => (c.blank ? [i] : [])));
      expect(solvable(p.eqs.map((e) => [e[0], e[2], e[4]]), blanks)).toBe(true);
    }
  });

  it('tray = the blank values plus 2 fake numbers that are no solution, ascending', () => {
    for (const p of puzzles) {
      const values = p.cells.filter((c) => c.blank).map((c) => c.value).sort((a, b) => a - b);
      expect(p.decoys).toHaveLength(2);
      for (const d of p.decoys) {
        expect(values).not.toContain(d);
        expect(d).toBeGreaterThanOrEqual(1);
        expect(d).toBeLessThanOrEqual(max);
      }
      expect(p.tray).toEqual([...values, ...p.decoys].sort((a, b) => a - b));
    }
  });

  it('no two cells share a position; every orthogonal neighbour pair belongs to one equation', () => {
    for (const p of puzzles) {
      const at = new Map(p.cells.map((c, i) => [`${c.r},${c.c}`, i]));
      expect(at.size).toBe(p.cells.length);
      const together = new Set<string>();
      for (const eq of p.eqs) for (let i = 0; i < 4; i++) together.add(`${eq[i]}-${eq[i + 1]}`);
      for (const [key, i] of at) {
        const [r, c] = key.split(',').map(Number);
        for (const j of [at.get(`${r},${c + 1}`), at.get(`${r + 1},${c}`)]) {
          if (j !== undefined) expect(together.has(`${i}-${j}`)).toBe(true);
        }
      }
    }
  });

  it('has plus and minus equations somewhere', () => {
    const ops = new Set(puzzles.flatMap((p) => p.cells.filter((c) => c.kind === 'op').map((c) => c.text)));
    expect(ops).toEqual(new Set(['+', '−']));
  });
});

describe('clampPuzzleMax', () => {
  it('keeps the slider range 20..100 in steps of 10', () => {
    expect(PUZZLE_MAXES).toEqual([20, 30, 40, 50, 60, 70, 80, 90, 100]);
    expect([undefined, 5, 10, 24, 55, 100, 500].map(clampPuzzleMax)).toEqual([20, 20, 20, 20, 60, 100, 100]);
  });
});

describe('solvable', () => {
  it('rejects blanks that cannot be deduced (two unknowns in the only equation)', () => {
    expect(solvable([[0, 1, 2]], new Set([0, 1]))).toBe(false);
    expect(solvable([[0, 1, 2]], new Set([0]))).toBe(true);
  });

  it('follows chains across crossing equations', () => {
    // cell 1 is shared: eq A has unknowns {0,1}, eq B has unknown {1} only → 1 first, then 0.
    expect(solvable([[0, 1, 2], [1, 3, 4]], new Set([0, 1]))).toBe(true);
  });
});

describe('PuzzleRound', () => {
  const puzzle = generatePuzzle(20, 2, seeded(7));
  const blankIds = puzzle.cells.flatMap((c, i) => (c.blank ? [i] : []));

  it('accepts the solution value, rejects others and counts mistakes', () => {
    const r = new PuzzleRound(puzzle);
    r.begin(0);
    const id = blankIds[0];
    const right = puzzle.cells[id].value;
    expect(r.place(id, right + 1, 100)).toBe('wrong');
    expect(r.mistakes).toBe(1);
    expect(r.place(id, right, 200)).toBe('correct');
    expect(r.place(id, right, 300)).toBe('ignored');
  });

  it('ignores fixed cells and anything before begin or while paused', () => {
    const r = new PuzzleRound(puzzle);
    expect(r.place(blankIds[0], puzzle.cells[blankIds[0]].value, 0)).toBe('ignored');
    r.begin(0);
    const fixed = puzzle.cells.findIndex((c) => c.kind === 'num' && !c.blank);
    expect(r.place(fixed, puzzle.cells[fixed].value, 10)).toBe('ignored');
    r.pause(20);
    expect(r.place(blankIds[0], puzzle.cells[blankIds[0]].value, 30)).toBe('ignored');
  });

  it('pause excludes time; finishing the last blank stops the clock', () => {
    const r = new PuzzleRound(puzzle);
    r.begin(1000);
    r.pause(2000);
    r.resume(5000); // 3 s pause
    expect(r.elapsed(6000)).toBe(2000);
    blankIds.forEach((id, i) => r.place(id, puzzle.cells[id].value, 6000 + i));
    expect(r.done).toBe(true);
    const total = r.elapsed(99999);
    expect(total).toBe(5000 + blankIds.length - 1 - 3000 + 0); // end time − start − pause
    expect(r.summary()).toMatchObject({ count: blankIds.length, wrong: 0, totalMs: total });
  });
});
