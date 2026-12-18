import { axiosInstance } from '~/utils/axios/cache';
import type { LibraryEvent } from '~/utils/events/event';
import { buildLibraryEpisodeCounts } from '~/utils/receiver/sync-event';
import type { IDs } from '~/utils/receiver/types/id';

import type { AnilistCatalogStatus } from '../types/catalog/catalog-status';
import type { AnilistUserSettings } from '../types/user-settings';
import { deleteAnilistMetaObject, syncAnilistMetaObject } from './sync';
import { ANILIST_BASE_URL } from './url';

type AnilistEntryInfo = {
  episodes?: number;
  mediaListEntry?: {
    id: number;
    status: AnilistCatalogStatus;
    progress: number;
  } | null;
};

const entryQuery = `#graphql
  query ($id: Int) {
    Media(id: $id, type: ANIME) {
      episodes
      mediaListEntry { id status progress }
    }
  }
`;

async function getAnilistEntryInfo(
  id: number,
  userConfig: AnilistUserSettings,
): Promise<AnilistEntryInfo | null> {
  if (!userConfig.auth) {
    throw new Error('No user config! This should not happen!');
  }
  const response = await axiosInstance(ANILIST_BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${userConfig.auth.access_token}`,
    },
    data: { query: entryQuery, variables: { id } },
  });
  if (response.status !== 200) {
    throw new Error(`Anilist Api returned with a ${response.status} status.`);
  }
  return (response.data.data.Media as AnilistEntryInfo | null) ?? null;
}

export async function syncAnilistLibraryEvent(
  event: LibraryEvent,
  ids: Partial<IDs>,
  userConfig: AnilistUserSettings,
): Promise<void> {
  const id = ids.anilist;
  if (!id) {
    throw new Error('No Anilist ID provided!');
  }
  const mediaId = Number(id);
  if (event.action === 'libraryAdd') {
    await syncAnilistMetaObject(mediaId, 'PLANNING', undefined, userConfig);
    return;
  }

  const info = await getAnilistEntryInfo(mediaId, userConfig);
  const entry = info?.mediaListEntry;
  if (!entry) {
    return;
  }

  if (event.action === 'libraryRemove') {
    await deleteAnilistMetaObject(entry.id, userConfig);
    return;
  }

  if (event.action !== 'unwatched') {
    return;
  }
  const counts = buildLibraryEpisodeCounts(event);
  if (!counts.length) {
    return;
  }
  const lowest = Math.min(...counts.map((count) => count.episode));
  if (entry.progress < lowest) {
    return;
  }
  const progress = Math.max(0, lowest - 1);
  const status: AnilistCatalogStatus =
    entry.status === 'COMPLETED' ? 'CURRENT' : entry.status;
  await syncAnilistMetaObject(
    mediaId,
    status,
    { season: 0, episode: progress },
    userConfig,
  );
}
