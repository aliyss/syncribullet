import { Importers } from '~/utils/importer/types/importers';
import type { IDs } from '~/utils/receiver/types/id';

import type {
  SyncLeadOptions,
  SyncLibraryItem,
  SyncStatus,
} from './library-item';
import { getSyncProgress } from './library-item';
import { mergeClustersByStremioTitle, syncItemsMatch } from './merge-titles';

export type SyncDiffKind = 'missing' | 'update';

export type SyncDiffEntry = {
  kind: SyncDiffKind;
  item: SyncLibraryItem;
  target?: SyncLibraryItem;
};

type SyncCluster = {
  ids: Partial<IDs>;
  items: SyncLibraryItem[];
};

const STATUS_RANK: Record<SyncStatus, number> = {
  completed: 5,
  watching: 4,
  paused: 3,
  planned: 2,
  dropped: 1,
};

function time(value?: string): number {
  if (!value) {
    return 0;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function idKeys(ids: Partial<IDs>): string[] {
  const keys: string[] = [];
  for (const key of Object.keys(ids) as (keyof IDs)[]) {
    const value = ids[key];
    if (value !== undefined) {
      keys.push(`${key}:${String(value)}`);
    }
  }
  return keys;
}

function pickCanonical(
  items: SyncLibraryItem[],
  options: SyncLeadOptions,
): SyncLibraryItem {
  if (options.mode === 'source' && options.source) {
    const sourceItem = items.find((item) => item.service === options.source);
    if (sourceItem) {
      return sourceItem;
    }
  }
  const withoutStremio = items.filter(
    (item) => item.service !== Importers.STREMIO,
  );
  const pool = withoutStremio.length ? withoutStremio : items;
  if (options.mode === 'progress') {
    return pool.reduce((best, item) => {
      const byProgress = getSyncProgress(item) - getSyncProgress(best);
      if (byProgress !== 0) {
        return byProgress > 0 ? item : best;
      }
      const byTime = time(item.updatedAt) - time(best.updatedAt);
      if (byTime !== 0) {
        return byTime > 0 ? item : best;
      }
      const byStatus = STATUS_RANK[item.status] - STATUS_RANK[best.status];
      return byStatus > 0 ? item : best;
    });
  }
  return pool.reduce((best, item) => {
    const byTime = time(item.updatedAt) - time(best.updatedAt);
    if (byTime !== 0) {
      return byTime > 0 ? item : best;
    }
    const byStatus = STATUS_RANK[item.status] - STATUS_RANK[best.status];
    if (byStatus !== 0) {
      return byStatus > 0 ? item : best;
    }
    return getSyncProgress(item) > getSyncProgress(best) ? item : best;
  });
}

export function mergeSyncLibraries(
  libraries: SyncLibraryItem[][],
  options: SyncLeadOptions = { mode: 'updated' },
): SyncLibraryItem[] {
  const clusters: SyncCluster[] = [];
  const index = new Map<string, SyncCluster>();

  for (const library of libraries) {
    for (const item of library) {
      const matches = new Set<SyncCluster>();
      for (const key of idKeys(item.ids)) {
        const found = index.get(key);
        if (found) {
          matches.add(found);
        }
      }
      let cluster = matches.values().next().value as SyncCluster | undefined;
      if (!cluster) {
        cluster = { ids: {}, items: [] };
        clusters.push(cluster);
      }
      for (const other of matches) {
        if (other === cluster) {
          continue;
        }
        cluster.items.push(...other.items);
        cluster.ids = { ...other.ids, ...cluster.ids };
        clusters.splice(clusters.indexOf(other), 1);
      }
      cluster.items.push(item);
      cluster.ids = { ...cluster.ids, ...item.ids };
      for (const key of idKeys(cluster.ids)) {
        index.set(key, cluster);
      }
    }
  }

  return mergeClustersByStremioTitle(clusters).map((cluster) => {
    const canonical = pickCanonical(cluster.items, options);
    return {
      ...canonical,
      ids: cluster.ids,
      totalEpisodes:
        canonical.totalEpisodes ??
        cluster.items.find((entry) => entry.totalEpisodes)?.totalEpisodes,
      poster:
        canonical.poster ?? cluster.items.find((entry) => entry.poster)?.poster,
    };
  });
}

export function diffSyncLibraries(
  source: SyncLibraryItem[],
  target: SyncLibraryItem[],
): SyncDiffEntry[] {
  const result: SyncDiffEntry[] = [];

  for (const item of source) {
    const match = target.find((candidate) => syncItemsMatch(item, candidate));
    if (!match) {
      result.push({ kind: 'missing', item });
      continue;
    }

    const sameStatus = item.status === match.status;
    if (
      sameStatus &&
      (item.status === 'completed' || item.status === 'planned')
    ) {
      continue;
    }
    const total = item.totalEpisodes ?? match.totalEpisodes;
    const clamp = (value: number) => (total ? Math.min(value, total) : value);
    const sameProgress =
      clamp(getSyncProgress(item)) === clamp(getSyncProgress(match));
    if (sameStatus && sameProgress) {
      continue;
    }

    result.push({ kind: 'update', item, target: match });
  }

  return result.sort((a, b) => a.item.title.localeCompare(b.item.title));
}
