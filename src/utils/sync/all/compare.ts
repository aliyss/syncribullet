import { clearHttpCache } from '~/utils/axios/cache';
import { clearSessionCache } from '~/utils/axios/client-cache';

import type { SyncDiffEntry } from '../diff-library';
import { diffSyncLibraries, mergeSyncLibraries } from '../diff-library';
import type {
  SyncLeadOptions,
  SyncLibraryItem,
  SyncService,
  SyncStatus,
} from '../library-item';
import { isReadOnlySyncService } from '../library-item';
import type { SyncServiceInput } from '../load-library';
import { loadSyncLibrary } from '../load-library';
import { syncItemsMatch } from '../merge-titles';
import { isSyncSupported } from '../targets/support';

export type SyncServiceDiff = {
  service: SyncService;
  libraryCount: number;
  unsupportedCount: number;
  readOnly?: boolean;
  diff: SyncDiffEntry[];
};

export type SyncCellState =
  | {
      status: SyncStatus;
      progress: number;
    }
  | 'missing'
  | 'unsupported'
  | 'source-only';

export type SyncRow = {
  item: SyncLibraryItem;
  cells: Partial<Record<SyncService, SyncCellState>>;
  changed: SyncService[];
};

export type SyncCompareError = {
  service: SyncService;
  message: string;
};

export type SyncCompareResult = {
  mergedCount: number;
  services: SyncServiceDiff[];
  rows: SyncRow[];
  errors: SyncCompareError[];
};

export type SyncServiceSummary = {
  service: SyncService;
  libraryCount: number;
  changeCount: number;
  unsupportedCount: number;
  readOnly?: boolean;
};

export type SyncCompareView = {
  mergedCount: number;
  services: SyncServiceSummary[];
  rows: SyncRow[];
  errors: SyncCompareError[];
};

type LoadedLibrary = {
  service: SyncService;
  items: SyncLibraryItem[];
};

export function toCompareView(result: SyncCompareResult): SyncCompareView {
  return {
    mergedCount: result.mergedCount,
    services: result.services.map((entry) => ({
      service: entry.service,
      libraryCount: entry.libraryCount,
      changeCount: entry.diff.length,
      unsupportedCount: entry.unsupportedCount,
      readOnly: entry.readOnly,
    })),
    rows: result.rows,
    errors: result.errors,
  };
}

export async function compareSyncServices(
  inputs: SyncServiceInput[],
  options: SyncLeadOptions = { mode: 'updated' },
): Promise<SyncCompareResult> {
  await clearHttpCache();
  await clearSessionCache();
  const results = await Promise.allSettled(
    inputs.map((input) => loadSyncLibrary(input.service, input.config)),
  );
  const loaded: LoadedLibrary[] = [];
  const errors: SyncCompareError[] = [];

  results.forEach((result, index) => {
    const service = inputs[index].service;
    if (result.status === 'fulfilled') {
      loaded.push({ service, items: result.value });
      return;
    }
    errors.push({
      service,
      message:
        (result.reason as Error).message || 'Failed to load the library.',
    });
  });

  const merged = mergeSyncLibraries(
    loaded.map((entry) => entry.items),
    options,
  );
  const unsupportedByService = new Map<SyncService, Set<SyncLibraryItem>>();
  const services = loaded.map((entry) => {
    const readOnly = isReadOnlySyncService(entry.service);
    const rawDiff = readOnly ? [] : diffSyncLibraries(merged, entry.items);
    const diff = rawDiff.filter((item) =>
      isSyncSupported(entry.service, item.item),
    );
    const unsupported = rawDiff.filter(
      (item) => !isSyncSupported(entry.service, item.item),
    );
    unsupportedByService.set(
      entry.service,
      new Set(unsupported.map((item) => item.item)),
    );
    return {
      service: entry.service,
      libraryCount: entry.items.length,
      unsupportedCount: unsupported.length,
      readOnly,
      diff,
    };
  });
  const changedByService = new Map(
    services.map((entry) => [
      entry.service,
      new Set(entry.diff.map((diff) => diff.item)),
    ]),
  );

  const rows: SyncRow[] = merged
    .map((item) => {
      const cells: Partial<Record<SyncService, SyncCellState>> = {};
      for (const entry of loaded) {
        if (unsupportedByService.get(entry.service)?.has(item)) {
          cells[entry.service] = 'unsupported';
          continue;
        }
        const match = entry.items.find((candidate) =>
          syncItemsMatch(item, candidate),
        );
        if (match) {
          cells[entry.service] = {
            status: match.status,
            progress: match.progress,
          };
        } else {
          cells[entry.service] = isReadOnlySyncService(entry.service)
            ? 'source-only'
            : 'missing';
        }
      }
      const changed = loaded
        .map((entry) => entry.service)
        .filter((service) => changedByService.get(service)?.has(item));
      return { item, cells, changed };
    })
    .sort((a, b) => a.item.title.localeCompare(b.item.title));

  return { mergedCount: merged.length, services, rows, errors };
}
