import type { IDs } from '~/utils/receiver/types/id';

import type { SyncLibraryItem } from '../library-item';
import type { RawIds, RawWatchlist } from './mdblist-fetch';

export type RankedItem = {
  rank: number;
  item: SyncLibraryItem;
};

export function mapRawIds(raw?: RawIds): Partial<IDs> {
  const ids: Partial<IDs> = {};
  if (raw?.imdb) ids.imdb = raw.imdb;
  if (raw?.tmdb !== undefined) ids.tmdb = raw.tmdb;
  if (raw?.tvdb !== undefined) ids.tvdb = raw.tvdb;
  if (raw?.trakt !== undefined) ids.trakt = raw.trakt;
  if (raw?.kitsu !== undefined) ids.kitsu = raw.kitsu;
  if (raw?.mdblist && /^\d+$/.test(raw.mdblist)) {
    ids.mdblist = Number(raw.mdblist);
  }
  return ids;
}

export function mapWatchlistIds(item: RawWatchlist): Partial<IDs> {
  return mapRawIds({
    imdb: item.imdb_id,
    tmdb: item.tmdb_id,
    tvdb: item.tvdb_id,
    mdblist: item.mdblist_id,
  });
}

export function itemKey(ids: Partial<IDs>, title: string): string {
  const value =
    ids.imdb ?? ids.tmdb ?? ids.tvdb ?? ids.kitsu ?? ids.trakt ?? ids.mdblist;
  return value !== undefined ? String(value) : title.toLowerCase();
}

function time(value?: string): number {
  if (!value) {
    return 0;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function mergeItem(
  map: Map<string, RankedItem>,
  item: SyncLibraryItem,
  rank: number,
): void {
  const key = itemKey(item.ids, item.title);
  const existing = map.get(key);
  if (!existing) {
    map.set(key, { rank, item });
    return;
  }
  const byTime = time(item.updatedAt) - time(existing.item.updatedAt);
  const preferNew = byTime !== 0 ? byTime > 0 : rank >= existing.rank;
  if (preferNew) {
    map.set(key, {
      rank,
      item: {
        ...existing.item,
        ...item,
        ids: { ...existing.item.ids, ...item.ids },
      },
    });
    return;
  }
  map.set(key, {
    rank: existing.rank,
    item: {
      ...existing.item,
      ids: { ...item.ids, ...existing.item.ids },
    },
  });
}
