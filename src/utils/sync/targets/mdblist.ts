import { ManifestReceiverTypes } from '~/utils/manifest';
import {
  addMDBListWatchlist,
  dropMDBListShow,
  markMDBListWatched,
  removeMDBListDroppedShow,
  removeMDBListWatched,
  removeMDBListWatchlist,
} from '~/utils/receivers/mdblist/api/sync';
import type { MDBListUserSettings } from '~/utils/receivers/mdblist/types/user-settings';

import type { SyncDiffEntry } from '../diff-library';
import { SyncSkipError, getSyncProgress } from '../library-item';

type CleanupOptions = {
  watchlist?: boolean;
  watched?: boolean;
  dropped?: boolean;
};

async function cleanupLists(
  ids: Parameters<typeof removeMDBListWatchlist>[0],
  type: ManifestReceiverTypes,
  config: MDBListUserSettings,
  options: CleanupOptions,
): Promise<void> {
  const tasks: Promise<void>[] = [];
  if (options.watchlist) {
    tasks.push(removeMDBListWatchlist(ids, type, config));
  }
  if (options.watched) {
    tasks.push(removeMDBListWatched(ids, type, undefined, config));
  }
  if (options.dropped && type !== ManifestReceiverTypes.MOVIE) {
    tasks.push(removeMDBListDroppedShow(ids, config));
  }
  await Promise.allSettled(tasks);
}

export async function syncMDBListItem(
  entry: SyncDiffEntry,
  config: MDBListUserSettings,
): Promise<void> {
  const item = entry.item;
  const ids = entry.target ? { ...item.ids, ...entry.target.ids } : item.ids;

  if (item.status === 'paused') {
    throw new SyncSkipError('MDBList does not support paused items.');
  }

  if (item.status === 'planned') {
    await addMDBListWatchlist(ids, item.type, config);
    await cleanupLists(ids, item.type, config, {
      watched: true,
      dropped: true,
    });
    return;
  }

  if (item.status === 'dropped') {
    if (item.type === ManifestReceiverTypes.MOVIE) {
      throw new SyncSkipError('MDBList cannot mark a movie as dropped.');
    }
    await dropMDBListShow(ids, config);
    await cleanupLists(ids, item.type, config, { watchlist: true });
    return;
  }

  if (item.status === 'completed') {
    await markMDBListWatched(ids, item.type, undefined, config);
    await cleanupLists(ids, item.type, config, {
      watchlist: true,
      dropped: true,
    });
    return;
  }

  if (item.type === ManifestReceiverTypes.MOVIE) {
    throw new SyncSkipError('MDBList cannot mark a movie as watching.');
  }
  const progress = getSyncProgress(item);
  if (progress <= 0) {
    throw new SyncSkipError('MDBList needs episode progress for watching.');
  }
  const episodes = Array.from({ length: progress }, (_, index) => ({
    season: 1,
    episode: index + 1,
  }));
  await markMDBListWatched(ids, item.type, episodes, config);
  await cleanupLists(ids, item.type, config, {
    watchlist: true,
    dropped: true,
  });
}
