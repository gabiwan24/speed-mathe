import { formatTime } from './logic/format';
import type { Puzzle } from './logic/puzzle';
import { PuzzleRound } from './logic/puzzle-round';
import type { RoundSummary } from './logic/round';

const WRONG_MS = 420;
/** The last tile lands first, then the round ends (the child sees the finished puzzle). */
const FINISH_MS = 500;
const FLY_MS = 200;

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/**
 * The puzzle screen: grid of equation cells + tray of number tiles. Tap a tile, then a blank (or the other
 * way round). A right tile flies into the cell; a wrong one shakes, shows red and counts as a mistake.
 * Time, pause and quit are driven by main.ts through the returned handle.
 */
export function createPuzzleView(onDone: (summary: RoundSummary, puzzle: Puzzle) => void) {
  let round: PuzzleRound | null = null;
  let puzzle: Puzzle | null = null;
  let held = false;
  let selTile: number | null = null;
  let selCell: number | null = null;
  let frame = 0;
  /** Bumped on stop so late timers (finish, wrong-reset) of an abandoned round do nothing. */
  let epoch = 0;

  const grid = $('pz-grid');
  const tray = $('pz-tray');
  const feedback = $('pz-feedback');

  const later = (fn: () => void, ms: number) => {
    const e = epoch;
    setTimeout(() => e === epoch && fn(), ms);
  };

  function setFeedback(text: string, bad = false) {
    feedback.textContent = text || ' ';
    feedback.className = `feedback ${bad ? 'bad' : ''}`;
  }

  function render(p: Puzzle) {
    const area = $('pz-area');
    area.style.setProperty('--cols', String(p.cols));
    area.style.setProperty('--rows', String(p.rows));
    // One bar per equation, drawn first so the cells lie on top: horizontal and vertical bars show what belongs together.
    const bars = p.eqs
      .map((e) => {
        const a = p.cells[e[0]];
        const horiz = p.cells[e[4]].r === a.r;
        return horiz
          ? `<div class="pz-bar h" style="grid-row:${a.r + 1};grid-column:${a.c + 1} / span 5"></div>`
          : `<div class="pz-bar v" style="grid-row:${a.r + 1} / span 5;grid-column:${a.c + 1}"></div>`;
      })
      .join('');
    grid.innerHTML = bars + p.cells
      .map((c, i) => {
        const digits = c.kind === 'num' ? ` d${String(c.value).length}` : '';
        const blank = c.blank ? ' blank' : '';
        const text = c.kind === 'num' && c.blank ? '' : c.text;
        const attr = c.blank ? ` data-cell="${i}" role="button" aria-label="Leeres Feld"` : '';
        return `<div class="pz-cell ${c.kind}${digits}${blank}" style="grid-row:${c.r + 1};grid-column:${c.c + 1}"${attr}>${text}</div>`;
      })
      .join('');
    tray.innerHTML = p.tray.map((v, i) => `<button type="button" class="pz-tile" data-tile="${i}" aria-pressed="false">${v}</button>`).join('');
    selTile = selCell = null;
    setFeedback('');
    updateProgress();
  }

  function updateProgress() {
    if (!round) return;
    $('pz-progress').textContent = `${round.filled.size} / ${round.blanks}`;
    $('pz-fill').style.transform = `scaleX(${round.filled.size / round.blanks})`;
  }

  const cellEl = (i: number) => grid.querySelector<HTMLElement>(`[data-cell="${i}"]`)!;
  const tileEl = (i: number) => tray.querySelector<HTMLButtonElement>(`[data-tile="${i}"]`)!;

  function select(tile: number | null, cell: number | null) {
    selTile = tile;
    selCell = cell;
    tray.querySelectorAll<HTMLElement>('.pz-tile').forEach((t) => t.setAttribute('aria-pressed', String(Number(t.dataset.tile) === tile)));
    grid.querySelectorAll<HTMLElement>('.pz-cell.blank').forEach((c) => c.classList.toggle('sel', Number(c.dataset.cell) === cell));
    grid.classList.toggle('picking', tile !== null);
  }

  /** The tile travels from the tray to the cell instead of teleporting. */
  function fly(from: HTMLElement, to: HTMLElement, value: number, done: () => void) {
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const ghost = from.cloneNode(true) as HTMLElement;
    ghost.className = 'pz-tile pz-ghost';
    ghost.removeAttribute('data-tile');
    Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = ghost.animate(
      [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${b.width / a.width}, ${b.height / a.height})` }],
      { duration: FLY_MS, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'forwards' },
    );
    const land = () => {
      ghost.remove();
      done();
    };
    anim.finished.then(land, land);
    void value;
  }

  function attempt(cell: number, tile: number) {
    if (!round || !puzzle || held) return;
    const value = puzzle.tray[tile];
    const outcome = round.place(cell, value, performance.now());
    const el = cellEl(cell);
    select(null, null);
    if (outcome === 'correct') {
      setFeedback('');
      const t = tileEl(tile);
      t.classList.add('used');
      t.disabled = true;
      el.classList.remove('sel');
      // The cell is taken now (no second tile can go in); the number shows up when the tile lands.
      el.classList.add('taken');
      fly(t, el, value, () => {
        el.textContent = String(value);
        el.classList.add('placed');
      });
      updateProgress();
      if (round.done) {
        const summary = round.summary();
        const p = puzzle;
        later(() => {
          cancelAnimationFrame(frame);
          onDone(summary, p);
        }, FLY_MS + FINISH_MS);
      }
    } else if (outcome === 'wrong') {
      setFeedback('Nochmal!', true);
      el.textContent = String(value);
      el.classList.remove('bad');
      void el.offsetWidth;
      el.classList.add('bad');
      later(() => {
        el.textContent = '';
        el.classList.remove('bad');
        setFeedback('');
      }, WRONG_MS);
    }
  }

  tray.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-tile]');
    if (!btn || btn.disabled || held || !round) return;
    const tile = Number(btn.dataset.tile);
    if (selCell !== null) attempt(selCell, tile);
    else select(selTile === tile ? null : tile, null);
  });

  grid.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-cell]');
    if (!el || el.classList.contains('taken') || held || !round) return;
    const cell = Number(el.dataset.cell);
    if (selTile !== null) attempt(cell, selTile);
    else select(null, selCell === cell ? null : cell);
  });

  function loop() {
    if (!round) return;
    // Number and unit sit in two fixed columns (same as the task clock), so nothing jumps.
    const t = formatTime(round.elapsed(performance.now()));
    if ($('pz-clock-val').textContent !== t.value) $('pz-clock-val').textContent = t.value;
    if ($('pz-clock-unit').textContent !== t.unit) $('pz-clock-unit').textContent = t.unit;
    frame = requestAnimationFrame(loop);
  }

  return {
    /** Renders the puzzle (the view must already be visible so sizes are real) and starts the clock. */
    begin(p: Puzzle) {
      this.stop();
      puzzle = p;
      round = new PuzzleRound(p);
      held = false;
      render(p);
      round.begin(performance.now());
      loop();
    },
    /** True while a puzzle is on screen and not yet solved. */
    get active() {
      return round !== null;
    },
    pause(): boolean {
      if (!round || held || !round.active) return false;
      held = true;
      round.pause(performance.now());
      return true;
    },
    resume() {
      if (!round) return;
      held = false;
      round.resume(performance.now());
    },
    stop() {
      epoch++;
      cancelAnimationFrame(frame);
      round = null;
      puzzle = null;
      select(null, null);
    },
  };
}
