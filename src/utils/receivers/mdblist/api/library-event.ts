import type { LibraryEvent } from '~/utils/events/event';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { buildLibraryEpisodeCounts } from '~/utils/receiver/sync-event';
import type { IDs } from '~/utils/receiver/types/id';

import type { MDBListUserSettings } from '../types/user-settings';
import {
  addMDBListWatchlist,
  removeMDBListDroppedShow,
  removeMDBListWatched,
  removeMDBListWatchlist,
} from './sync';

export async function syncMDBListLibraryEvent(
  event: LibraryEvent,
  ids: Partial<IDs>,
  userConfig: MDBListUserSettings,
): Promise<void> {
  if (event.action === 'libraryAdd') {
    await addMDBListWatchlist(ids, event.type, userConfig);
    return;
  }

  if (event.action === 'libraryRemove') {
    await removeMDBListWatchlist(ids, event.type, userConfig);
    await removeMDBListWatched(ids, event.type, undefined, userConfig);
    if (event.type !== ManifestReceiverTypes.MOVIE) {
      await removeMDBListDroppedShow(ids, userConfig);
    }
    return;
  }

  if (event.action !== 'unwatched') {
    return;
  }
  const counts = buildLibraryEpisodeCounts(event);
  await removeMDBListWatched(
    ids,
    event.type,
    counts.length ? counts : undefined,
    userConfig,
  );
}
