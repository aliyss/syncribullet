import { Importers } from '~/utils/importer/types/importers';
import { compareIDs } from '~/utils/receiver/types/id';
import type { IDs } from '~/utils/receiver/types/id';

import type { SyncLibraryItem } from './library-item';

type NamedCluster = {
  ids: Partial<IDs>;
  items: SyncLibraryItem[];
};

export function normalizeSyncTitle(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function syncItemsMatch(
  first: SyncLibraryItem,
  second: SyncLibraryItem,
): boolean {
  if (compareIDs(first.ids, second.ids)) {
    return true;
  }
  const firstTitle = normalizeSyncTitle(first.title);
  return Boolean(firstTitle) && firstTitle === normalizeSyncTitle(second.title);
}

function isStremioOnly(cluster: NamedCluster): boolean {
  return cluster.items.every((item) => item.service === Importers.STREMIO);
}

export function mergeClustersByStremioTitle<T extends NamedCluster>(
  clusters: T[],
): T[] {
  const byTitle = new Map<string, T>();
  const result: T[] = [];
  for (const cluster of clusters) {
    const stremioOnly = isStremioOnly(cluster);
    const titles = cluster.items
      .map((item) => normalizeSyncTitle(item.title))
      .filter(Boolean);
    const matched = titles
      .map((title) => byTitle.get(title))
      .find(
        (candidate) => candidate && (stremioOnly || isStremioOnly(candidate)),
      );
    if (matched) {
      if (!stremioOnly && isStremioOnly(matched)) {
        cluster.items.push(...matched.items);
        cluster.ids = { ...matched.ids, ...cluster.ids };
        result.splice(result.indexOf(matched), 1);
        result.push(cluster);
        for (const title of titles) {
          byTitle.set(title, cluster);
        }
        continue;
      }
      matched.items.push(...cluster.items);
      matched.ids = { ...cluster.ids, ...matched.ids };
      for (const title of titles) {
        byTitle.set(title, matched);
      }
      continue;
    }
    result.push(cluster);
    for (const title of titles) {
      if (!byTitle.has(title)) {
        byTitle.set(title, cluster);
      }
    }
  }
  return result;
}
