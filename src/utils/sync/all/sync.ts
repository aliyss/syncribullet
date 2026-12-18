import type { SyncLeadOptions, SyncService } from '../library-item';
import {
  SYNC_SERVICE_NAMES,
  SyncSkipError,
  isReadOnlySyncService,
} from '../library-item';
import type { SyncServiceInput } from '../load-library';
import type { SyncRunResult } from '../sync-target';
import { syncLibraryEntry } from '../sync-target';
import type { SyncCompareError } from './compare';
import { compareSyncServices } from './compare';

export type SyncServiceOutcome = SyncRunResult & {
  service: SyncService;
  total: number;
};

export type SyncAllResult = {
  mergedCount: number;
  results: SyncServiceOutcome[];
  errors: SyncCompareError[];
};

export type SyncLogLevel = 'info' | 'success' | 'warning' | 'error';

export type SyncLogEvent = {
  level: SyncLogLevel;
  message: string;
};

export type SyncProgressEvent =
  | ({ kind: 'log' } & SyncLogEvent)
  | { kind: 'progress'; done: number; total: number }
  | { kind: 'result'; result: SyncAllResult };

export type SyncProgressState = {
  done: number;
  total: number;
  logs: SyncLogEvent[];
  result?: SyncAllResult;
};

export function applySyncProgressEvent(
  state: SyncProgressState,
  event: SyncProgressEvent,
): SyncProgressState {
  if (event.kind === 'log') {
    return {
      ...state,
      logs: [...state.logs, { level: event.level, message: event.message }],
    };
  }
  if (event.kind === 'progress') {
    return { ...state, done: event.done, total: event.total };
  }
  return { ...state, result: event.result };
}

export async function* syncAllServices(
  inputs: SyncServiceInput[],
  options: SyncLeadOptions = { mode: 'updated' },
): AsyncGenerator<SyncProgressEvent> {
  yield {
    kind: 'log',
    level: 'info',
    message: 'Loading libraries and comparing changes.',
  };
  yield { kind: 'progress', done: 0, total: 0 };
  const comparison = await compareSyncServices(inputs, options);

  for (const error of comparison.errors) {
    yield {
      kind: 'log',
      level: 'warning',
      message: `${SYNC_SERVICE_NAMES[error.service]}: ${error.message}`,
    };
  }

  const targets = comparison.services.filter(
    (entry) =>
      !entry.readOnly &&
      !isReadOnlySyncService(entry.service) &&
      entry.diff.length,
  );
  const total = targets.reduce((sum, entry) => sum + entry.diff.length, 0);
  yield { kind: 'progress', done: 0, total };
  if (!total) {
    yield {
      kind: 'log',
      level: 'info',
      message: 'No supported changes to sync.',
    };
  }

  const results: SyncServiceOutcome[] = [];
  let done = 0;
  for (const entry of comparison.services) {
    if (entry.readOnly || isReadOnlySyncService(entry.service)) {
      continue;
    }
    const input = inputs.find(
      (candidate) => candidate.service === entry.service,
    );
    if (!input) {
      continue;
    }
    const outcome: SyncRunResult = { synced: 0, skipped: [], failed: [] };
    if (entry.diff.length) {
      const name = SYNC_SERVICE_NAMES[entry.service];
      yield {
        kind: 'log',
        level: 'info',
        message: `${name}: sync ${String(entry.diff.length)} changes.`,
      };
      for (const diff of entry.diff) {
        const action = diff.kind === 'missing' ? 'Add' : 'Update';
        try {
          await syncLibraryEntry(entry.service, input.config, diff);
          outcome.synced += 1;
          yield {
            kind: 'log',
            level: 'success',
            message: `${name}: ${action} ${diff.item.title}.`,
          };
        } catch (error) {
          const reason = (error as Error).message || 'Sync failed.';
          if (error instanceof SyncSkipError) {
            outcome.skipped.push(`${diff.item.title}: ${reason}`);
            yield {
              kind: 'log',
              level: 'warning',
              message: `${name}: Skipped ${diff.item.title}. ${reason}`,
            };
          } else {
            outcome.failed.push(`${diff.item.title}: ${reason}`);
            yield {
              kind: 'log',
              level: 'error',
              message: `${name}: Failed ${diff.item.title}. ${reason}`,
            };
          }
        }
        done += 1;
        yield { kind: 'progress', done, total };
      }
    }
    results.push({
      service: entry.service,
      total: entry.diff.length,
      ...outcome,
    });
  }

  const result: SyncAllResult = {
    mergedCount: comparison.mergedCount,
    results,
    errors: comparison.errors,
  };
  yield {
    kind: 'log',
    level: 'success',
    message: `Sync finished. ${String(done)} of ${String(total)} changes processed.`,
  };
  yield { kind: 'result', result };
}
