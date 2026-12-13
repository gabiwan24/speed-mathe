import type { BestRound, RoundConfig } from './records';
import type { FactStats } from './stats';

export interface SaveData {
  v: 1;
  settings: RoundConfig;
  /** recordKey → best rounds, best first (max HISTORY_SIZE). history[key][0] is the record. */
  history: Record<string, BestRound[]>;
  /** recordKey → most recent finished round, shown as "Letzter Versuch" even outside the best 20. */
  last: Record<string, BestRound>;
  /** Setting of the most recently played round; the Highscore page opens on it. */
  lastCfg: RoundConfig | null;
  /** Stars collected over all finished rounds (see stars.ts). */
  stars: number;
  stats: FactStats;
}

const KEY = 'speed-mathe:v1';

export const defaults = (): SaveData => ({
  v: 1,
  settings: { mode: 'love', booster: false, length: 20, variant: 'clock', display: 'numbers', max: 20, level: 1 },
  history: {},
  last: {},
  lastCfg: null,
  stars: 0,
  stats: {},
});

/** Storage can be missing or throw (private mode, blocked site data) – the game must still run. */
export function load(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): SaveData {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return defaults();
    const data = JSON.parse(raw) as Partial<SaveData> & { records?: Record<string, BestRound> };
    if (data.v !== 1) return defaults();
    const base = defaults();
    // A display option that no longer exists (Fünferblöcke was removed) falls back to numbers.
    const display = (c: RoundConfig): RoundConfig => (c.display && c.display !== 'balls' ? { ...c, display: 'numbers' } : c);
    return {
      v: 1,
      settings: display({ ...base.settings, ...data.settings }),
      // Early builds stored only the single record per setting; it becomes the first history entry.
      history: data.history ?? Object.fromEntries(Object.entries(data.records ?? {}).map(([k, r]) => [k, [r]])),
      last: data.last ?? {},
      lastCfg: data.lastCfg ? display(data.lastCfg) : null,
      stars: typeof data.stars === 'number' && data.stars >= 0 ? Math.floor(data.stars) : 0,
      stats: data.stats ?? {},
    };
  } catch {
    return defaults();
  }
}

export function save(data: SaveData, storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify(data));
  } catch {
    // Quota or blocked storage: progress is lost for this session only.
  }
}
