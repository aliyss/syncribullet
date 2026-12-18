import type { LibraryEvent } from '~/utils/events/event';
import { buildLibraryEpisodeCounts } from '~/utils/receiver/sync-event';
import type { IDs } from '~/utils/receiver/types/id';

import type { KitsuCatalogStatus } from '../types/catalog/catalog-status';
import type { KitsuCatalogType } from '../types/catalog/catalog-type';
import type { KitsuUserSettings } from '../types/user-settings';
import { getKitsuCurrentUser } from './current-user';
import { getKitsuMinimalMetaObject } from './meta-object';
import { deleteKitsuMetaObject, syncKitsuMetaObject } from './sync';

export async function syncKitsuLibraryEvent(
  event: LibraryEvent,
  ids: Partial<IDs>,
  userConfig: KitsuUserSettings,
): Promise<void> {
  const id = ids.kitsu;
  if (!id) {
    throw new Error('No Kitsu ID provided!');
  }
  const currentUser = await getKitsuCurrentUser(userConfig);
  const media = await getKitsuMinimalMetaObject(
    Number(id),
    'anime' as KitsuCatalogType,
    userConfig,
    currentUser,
  );
  const first = media.data[0];
  const fallback = 'type' in first;
  const entry = fallback ? undefined : first;
  const entryId = fallback ? undefined : first.id;
  const progress = entry?.attributes.progress ?? 0;
  const status = entry?.attributes.status;

  if (event.action === 'libraryAdd') {
    await syncKitsuMetaObject(
      Number(id),
      'planned',
      { season: 0, episode: progress },
      userConfig,
      currentUser,
      entryId,
    );
    return;
  }

  if (event.action === 'libraryRemove') {
    if (entryId) {
      await deleteKitsuMetaObject(entryId, userConfig);
    }
    return;
  }

  if (event.action !== 'unwatched' || !entryId) {
    return;
  }
  const counts = buildLibraryEpisodeCounts(event);
  if (!counts.length) {
    return;
  }
  const lowest = Math.min(...counts.map((count) => count.episode));
  if (progress < lowest) {
    return;
  }
  const nextStatus: KitsuCatalogStatus =
    status === 'completed' ? 'current' : (status ?? 'current');
  await syncKitsuMetaObject(
    Number(id),
    nextStatus,
    { season: 0, episode: lowest - 1 },
    userConfig,
    currentUser,
    entryId,
  );
}
