import type { LibraryEvent } from '~/utils/events/event';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { createIDCatalogString } from '~/utils/receiver/types/catalog-id';
import type { IDs } from '~/utils/receiver/types/id';
import { syncSimklLibraryEvent } from '~/utils/receivers/simkl/api/sync';
import type { SimklUserSettings } from '~/utils/receivers/simkl/types/user-settings';

import type { SyncDiffEntry } from '../diff-library';
import {
  type SyncLibraryItem,
  SyncSkipError,
  getSyncProgress,
} from '../library-item';

function makeEvent(
  item: SyncLibraryItem,
  ids: Partial<IDs>,
  action: LibraryEvent['action'],
  episodes: LibraryEvent['episodes'],
): LibraryEvent {
  return {
    kind: 'library',
    type: item.type,
    id: createIDCatalogString(ids) ?? 'simkl',
    action,
    ids,
    count: undefined,
    videoIds: [],
    episodes,
  };
}

export async function syncSimklItem(
  entry: SyncDiffEntry,
  config: SimklUserSettings,
): Promise<void> {
  const item = entry.item;
  const ids = entry.target ? { ...item.ids, ...entry.target.ids } : item.ids;

  if (item.status === 'paused' || item.status === 'dropped') {
    throw new SyncSkipError('Simkl does not support this status yet.');
  }

  if (item.type === ManifestReceiverTypes.MOVIE) {
    if (item.status === 'planned') {
      await syncSimklLibraryEvent(
        makeEvent(item, ids, 'libraryAdd', []),
        ids,
        config,
      );
      return;
    }
    if (item.status === 'completed') {
      await syncSimklLibraryEvent(
        makeEvent(item, ids, 'watched', []),
        ids,
        config,
      );
      return;
    }
    throw new SyncSkipError('Simkl needs a watched or planned movie.');
  }

  if (item.status === 'planned') {
    await syncSimklLibraryEvent(
      makeEvent(item, ids, 'libraryAdd', []),
      ids,
      config,
    );
    return;
  }

  if (item.status === 'completed') {
    await syncSimklLibraryEvent(
      makeEvent(item, ids, 'watched', []),
      ids,
      config,
    );
    return;
  }

  const progress = getSyncProgress(item);
  if (progress <= 0) {
    throw new SyncSkipError(
      'Simkl needs episode progress to mark a show as watching.',
    );
  }
  const episodes = Array.from({ length: progress }, (_, index) => ({
    season: 1,
    episode: index + 1,
  }));
  await syncSimklLibraryEvent(
    makeEvent(item, ids, 'watched', episodes),
    ids,
    config,
  );
}
