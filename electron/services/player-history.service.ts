import { userDatabaseService } from './auth/user-database.service';

/**
 * One point on the dashboard's player-activity chart: the epoch-ms timestamp and the
 * player count of every known instance at that moment (0 for stopped servers).
 */
export interface PlayerHistorySample {
  t: number;
  counts: Record<string, number>;
}

/**
 * A rolling 24-hour record of player counts per instance, sampled here rather than in a client
 * (which may not be open) and kept in the application database so every client sees the same one.
 */
export class PlayerHistoryService {
  static readonly SAMPLE_INTERVAL_MS = 60 * 1000;
  static readonly RETENTION_MS = 24 * 60 * 60 * 1000;
  /** How long after a possible change the sample is taken, so a burst of events makes one sample. */
  static readonly CHANGE_DELAY_MS = 2000;

  private timer: NodeJS.Timeout | null = null;
  private changeTimer: NodeJS.Timeout | null = null;
  private getCounts: (() => Promise<Record<string, number>>) | null = null;
  private onChange: (() => void) | null = null;
  private lastCounts: Record<string, number> | null = null;

  /**
   * Begin sampling once a minute. `getCounts` is injected so this service does not have to
   * know how instances are enumerated; it should return the current player count per
   * instance id. `onChange` hears of each sample {@link sampleSoon} records.
   */
  start(getCounts: () => Promise<Record<string, number>>, onChange?: () => void): void {
    this.stop();
    this.getCounts = getCounts;
    this.onChange = onChange ?? null;

    this.timer = setInterval(() => void this.sample(), PlayerHistoryService.SAMPLE_INTERVAL_MS);
    // Take one sample immediately so a freshly started app has a point on the chart.
    void this.sample();
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.changeTimer) {
      clearTimeout(this.changeTimer);
      this.changeTimer = null;
    }
    this.getCounts = null;
    this.onChange = null;
  }

  /**
   * A player count may have changed: sample shortly rather than at the next minute, so the chart
   * keeps up with the live count. A sample that matches the last one is not written: every sample
   * holds every server, and each chart fetch carries a day of them.
   */
  sampleSoon(): void {
    if (!this.getCounts || this.changeTimer) return;
    this.changeTimer = setTimeout(() => {
      this.changeTimer = null;
      void this.sample(true).then(recorded => {
        if (recorded) this.onChange?.();
      });
    }, PlayerHistoryService.CHANGE_DELAY_MS);
  }

  /** True when a sample was written. `onlyIfChanged` skips one equal to the last. */
  private async sample(onlyIfChanged = false): Promise<boolean> {
    const getCounts = this.getCounts;
    if (!getCounts) return false;
    try {
      const counts = await getCounts();
      if (getCounts !== this.getCounts) return false;
      if (onlyIfChanged && this.lastCounts && sameCounts(counts, this.lastCounts)) return false;
      this.record(counts);
      this.lastCounts = { ...counts };
      return true;
    } catch (error) {
      console.debug('[player-history] Sampling failed:', error);
      return false;
    }
  }

  /** Append a sample and drop anything past the retention window. */
  record(counts: Record<string, number>, at: number = Date.now()): void {
    try {
      userDatabaseService.recordPlayerCounts(counts || {}, at, PlayerHistoryService.RETENTION_MS);
    } catch (error) {
      console.debug('[player-history] Could not write sample:', error);
    }
  }

  /** Samples within the retention window, oldest first. */
  getSamples(now: number = Date.now()): PlayerHistorySample[] {
    try {
      return userDatabaseService.listPlayerHistory(now - PlayerHistoryService.RETENTION_MS);
    } catch (error) {
      console.debug('[player-history] Could not read samples:', error);
      return [];
    }
  }
}

function sameCounts(a: Record<string, number>, b: Record<string, number>): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => a[key] === b[key]);
}

export const playerHistoryService = new PlayerHistoryService();
