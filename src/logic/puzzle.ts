import type { Rng } from './tasks';

/**
 * Zahlenrätsel: a cross-number puzzle. Equations "a + b = c" / "a − b = c" run left→right or top→bottom and
 * cross at shared number cells. Some numbers are blank; the child fills them from a tray.
 *
 * Layout lattice: numbers sit only on (even row, even column) cells; the operator and "=" sit on the odd
 * cell between them. An equation is a run of 5 cells starting on an even row/column. Because of the parity
 * two parallel equations can never touch, and a perpendicular one can only meet at a number cell, so no
 * accidental "reads-like-an-equation" neighbours exist (only end-to-end sharing needs an explicit check).
 */

/** Largest number, set with a slider in steps of 10. */
export const PUZZLE_MIN = 20;
export const PUZZLE_LIMIT = 100;
export const PUZZLE_STEP = 10;
export const PUZZLE_MAXES: number[] = Array.from({ length: (PUZZLE_LIMIT - PUZZLE_MIN) / PUZZLE_STEP + 1 }, (_, i) => PUZZLE_MIN + i * PUZZLE_STEP);
export const DEFAULT_PUZZLE_MAX = 20;

/** Any stored or typed value becomes a valid slider value. */
export function clampPuzzleMax(n: number | undefined): number {
  const v = Number.isFinite(n) ? (n as number) : DEFAULT_PUZZLE_MAX;
  return Math.min(PUZZLE_LIMIT, Math.max(PUZZLE_MIN, Math.round(v / PUZZLE_STEP) * PUZZLE_STEP));
}

/** Lattice size = largest bounding box (cells). Chosen so cells stay finger-sized on a 320 px phone. */
const LATTICE = 9;
const TARGET_EQS = 8;
const BLANK_SHARE = 0.45;

export interface PuzzleCell {
  r: number;
  c: number;
  kind: 'num' | 'op' | 'eq';
  /** Operator, "=" or the (solution) number. */
  text: string;
  /** Solution of a number cell, 0 otherwise. */
  value: number;
  blank: boolean;
}

/** 1 = at most one number missing per equation; 2 = up to two (solving another equation comes first). */
export type PuzzleLevel = 1 | 2;

export interface Puzzle {
  level: PuzzleLevel;
  rows: number;
  cols: number;
  cells: PuzzleCell[];
  /** Per equation the 5 cell indices in reading order: a, op, b, "=", c. */
  eqs: number[][];
  max: number;
  /** Values of the blanks, ascending – exactly one tile per blank, no decoys. */
  tray: number[];
  /** The two fake tiles in the tray (never a solution value), so the last equation cannot be guessed by elimination. */
  decoys: number[];
}

interface Eq {
  horiz: boolean;
  r: number;
  c: number;
  op: '+' | '−';
  nums: [number, number, number];
}

interface Slot {
  kind: PuzzleCell['kind'];
  text: string;
  value: number;
  /** Which orientations already use this cell (a number cell may serve one horizontal and one vertical equation). */
  h: boolean;
  v: boolean;
}

const rand = (rng: Rng, n: number) => Math.floor(rng() * n);
const pick = <T>(rng: Rng, list: T[]): T => list[rand(rng, list.length)];

function shuffle<T>(rng: Rng, list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(rng, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface Cand {
  op: '+' | '−';
  nums: [number, number, number];
}

/** All equations (all numbers in 1..max) that have value v at number position k (0 = a, 1 = b, 2 = c). */
function candidates(k: 0 | 1 | 2, v: number, max: number): Cand[] {
  const out: Cand[] = [];
  const plus = (a: number, b: number) => a >= 1 && b >= 1 && a + b <= max && out.push({ op: '+', nums: [a, b, a + b] });
  const minus = (a: number, b: number) => a <= max && b >= 1 && a - b >= 1 && out.push({ op: '−', nums: [a, b, a - b] });
  for (let x = 1; x <= max; x++) {
    if (k === 0) {
      plus(v, x);
      minus(v, x);
    } else if (k === 1) {
      plus(x, v);
      minus(x, v);
    } else {
      plus(x, v - x);
      minus(v + x, x);
    }
  }
  return out;
}

/** An equation with a 1 in it is trivial; keep those only when nothing else fits (tiny ranges). */
function withoutOnes(list: Cand[]): Cand[] {
  const rest = list.filter((c) => c.nums[0] !== 1 && c.nums[1] !== 1);
  return rest.length ? rest : list;
}

/** Cell positions of an equation, in reading order. */
function cellsOf(e: Eq): [number, number][] {
  return Array.from({ length: 5 }, (_, i) => (e.horiz ? [e.r, e.c + i] : [e.r + i, e.c]));
}

class Lattice {
  grid: (Slot | undefined)[][] = Array.from({ length: LATTICE }, () => Array(LATTICE).fill(undefined));
  eqs: Eq[] = [];

  /** Places the equation if it fits; returns false (and changes nothing) otherwise. */
  place(e: Eq): boolean {
    const pos = cellsOf(e);
    if (pos.some(([r, c]) => r < 0 || c < 0 || r >= LATTICE || c >= LATTICE)) return false;
    const texts = [String(e.nums[0]), e.op, String(e.nums[1]), '=', String(e.nums[2])];
    for (let i = 0; i < 5; i++) {
      const [r, c] = pos[i];
      const s = this.grid[r][c];
      if (!s) continue;
      // Only a number cell of the *other* orientation with the same value may be shared (a crossing).
      if (s.kind !== 'num' || s.text !== texts[i] || (e.horiz ? s.h : s.v)) return false;
    }
    for (let i = 0; i < 5; i++) {
      const [r, c] = pos[i];
      const kind = i === 1 ? 'op' : i === 3 ? 'eq' : 'num';
      const s = (this.grid[r][c] ??= { kind, text: texts[i], value: kind === 'num' ? Number(texts[i]) : 0, h: false, v: false });
      if (e.horiz) s.h = true;
      else s.v = true;
    }
    this.eqs.push(e);
    return true;
  }
}

/** Grows a lattice of crossing equations; returns null when it cannot reach `minEqs`. */
function grow(max: number, minEqs: number, rng: Rng): Lattice | null {
  const lat = new Lattice();
  const firstHoriz = rng() < 0.5;
  let list0: Cand[] = [];
  while (!list0.length) list0 = withoutOnes(candidates(rand(rng, 3) as 0 | 1 | 2, 1 + rand(rng, max), max));
  const first = pick(rng, list0);
  // Start near the middle so the puzzle can grow in every direction.
  const start = 2 * (1 + rand(rng, 2));
  const mid = 2 * (1 + rand(rng, 3));
  if (!lat.place({ horiz: firstHoriz, r: firstHoriz ? mid : start, c: firstHoriz ? start : mid, ...first })) return null;

  for (let attempt = 0; attempt < 300 && lat.eqs.length < TARGET_EQS; attempt++) {
    // Any number cell that serves just one orientation can host a crossing equation.
    const open: [number, number, Slot][] = [];
    for (let r = 0; r < LATTICE; r += 2)
      for (let c = 0; c < LATTICE; c += 2) {
        const s = lat.grid[r][c];
        if (s && s.kind === 'num' && s.h !== s.v) open.push([r, c, s]);
      }
    if (!open.length) break;
    const [r, c, s] = pick(rng, open);
    const horiz = !s.h; // the free orientation
    const k = rand(rng, 3) as 0 | 1 | 2;
    const list = shuffle(rng, withoutOnes(candidates(k, s.value, max)));
    for (const cand of list.slice(0, 6)) {
      const eq: Eq = { horiz, r: horiz ? r : r - 2 * k, c: horiz ? c - 2 * k : c, ...cand };
      if (lat.place(eq)) break;
    }
  }
  return lat.eqs.length >= minEqs ? lat : null;
}

const DECOYS = 2;

/** Fake numbers close to real ones (±1..3), never equal to a blank's value, within 1..max. */
function pickDecoys(values: number[], max: number, rng: Rng): number[] {
  const taken = new Set(values);
  const near = new Set<number>();
  for (const v of values) for (const d of [-3, -2, -1, 1, 2, 3]) if (v + d >= 1 && v + d <= max && !taken.has(v + d)) near.add(v + d);
  const out: number[] = [];
  const pool = shuffle(rng, [...near]);
  while (out.length < DECOYS && pool.length) out.push(pool.pop()!);
  // Tiny ranges: any other number will do.
  for (let v = 1; out.length < DECOYS && v <= max; v++) if (!taken.has(v) && !out.includes(v)) out.push(v);
  return out;
}

/** True when repeatedly solving any equation with exactly one unknown fills every blank. */
export function solvable(eqNums: number[][], blanks: Set<number>): boolean {
  const unknown = new Set(blanks);
  for (let progress = true; unknown.size && progress; ) {
    progress = false;
    for (const nums of eqNums) {
      const open = nums.filter((i) => unknown.has(i));
      if (open.length === 1) {
        unknown.delete(open[0]);
        progress = true;
      }
    }
  }
  return unknown.size === 0;
}

/** Builds the puzzle from a lattice: trims to the bounding box, picks the blanks. Null if too few blanks. */
function finish(lat: Lattice, max: number, level: PuzzleLevel, rng: Rng): Puzzle | null {
  let r0 = LATTICE, c0 = LATTICE, r1 = 0, c1 = 0;
  const index = new Map<string, number>();
  const cells: PuzzleCell[] = [];
  for (let r = 0; r < LATTICE; r++)
    for (let c = 0; c < LATTICE; c++) {
      const s = lat.grid[r][c];
      if (!s) continue;
      r0 = Math.min(r0, r); c0 = Math.min(c0, c); r1 = Math.max(r1, r); c1 = Math.max(c1, c);
      index.set(`${r},${c}`, cells.length);
      cells.push({ r, c, kind: s.kind, text: s.text, value: s.value, blank: false });
    }
  for (const cell of cells) {
    cell.r -= r0;
    cell.c -= c0;
  }
  const eqs = lat.eqs.map((e) => cellsOf(e).map(([r, c]) => index.get(`${r},${c}`)!));
  const eqNums = eqs.map((e) => [e[0], e[2], e[4]]);

  const numIds = shuffle(rng, cells.flatMap((c, i) => (c.kind === 'num' ? [i] : [])));
  const target = Math.min(numIds.length - 1, Math.max(3, Math.round(numIds.length * BLANK_SHARE)));
  const blanks = new Set<number>();
  const blanksIn = (nums: number[]) => nums.filter((i) => blanks.has(i)).length;
  const cap = level === 1 ? 1 : 2;
  for (const id of numIds) {
    if (blanks.size >= target) break;
    blanks.add(id);
    if (!solvable(eqNums, blanks) || eqNums.some((e) => blanksIn(e) > cap)) blanks.delete(id);
  }
  if (blanks.size < 3) return null;
  // Level 2 must really differ from level 1: some equation has two blanks (needs another equation first).
  if (level === 2 && !eqNums.some((e) => blanksIn(e) === 2)) return null;
  for (const id of blanks) cells[id].blank = true;
  const values = [...blanks].map((i) => cells[i].value);
  const decoys = pickDecoys(values, max, rng);
  return {
    level,
    rows: r1 - r0 + 1,
    cols: c1 - c0 + 1,
    cells,
    eqs,
    max,
    tray: [...values, ...decoys].sort((a, b) => a - b),
    decoys,
  };
}

/** A fresh puzzle whose numbers are all ≤ max. Always terminates: retries, then relaxes the equation count. */
export function generatePuzzle(max: number, level: PuzzleLevel = 2, rng: Rng = Math.random): Puzzle {
  for (const minEqs of [6, 5, 4, 3, 2]) {
    for (let i = 0; i < 80; i++) {
      const lat = grow(max, minEqs, rng);
      const puzzle = lat && finish(lat, max, level, rng);
      if (puzzle) return puzzle;
    }
  }
  // Practically unreachable (max ≥ 10 always yields 3+ equations); a fixed small puzzle keeps the game safe.
  return fallback(max, level);
}

function fallback(max: number, level: PuzzleLevel): Puzzle {
  const cells: PuzzleCell[] = [
    { r: 0, c: 0, kind: 'num', text: '2', value: 2, blank: true },
    { r: 0, c: 1, kind: 'op', text: '+', value: 0, blank: false },
    { r: 0, c: 2, kind: 'num', text: '3', value: 3, blank: false },
    { r: 0, c: 3, kind: 'eq', text: '=', value: 0, blank: false },
    { r: 0, c: 4, kind: 'num', text: '5', value: 5, blank: false },
  ];
  return { level, rows: 1, cols: 5, cells, eqs: [[0, 1, 2, 3, 4]], max, tray: [2, 4, 6], decoys: [4, 6] };
}

/** Does the equation hold? Used by tests (and as a safety net) – never trust stored answers alone. */
export function equationHolds(p: Puzzle, eq: number[]): boolean {
  const [a, op, b, , c] = eq.map((i) => p.cells[i]);
  return op.text === '+' ? a.value + b.value === c.value : a.value - b.value === c.value;
}
