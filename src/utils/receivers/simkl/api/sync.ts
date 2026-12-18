import type { IDs } from '~/utils/receiver/types/id';

import type { LibraryEvent } from '../../../events/event';
import type { SimklUserSettings } from '../types/user-settings';
import {
  type SimklSeason,
  type SimklWriteIds,
  buildSimklIds,
  buildSimklSeasons,
  isSimklMovie,
} from './media';
import { postSimkl } from './request';

type SimklListItem = {
  ids: SimklWriteIds;
  to?: string;
  status?: string;
  seasons?: SimklSeason[];
};

type SimklListBody = {
  movies?: SimklListItem[];
  shows?: SimklListItem[];
};

function buildListPayload(
  event: LibraryEvent,
  ids: SimklWriteIds,
): { path: string; data: SimklListBody } | null {
  const movie = isSimklMovie(event.type);
  const key = movie ? 'movies' : 'shows';
  const item: SimklListItem = { ids };

  if (event.action === 'libraryAdd') {
    item.to = 'plantowatch';
    return { path: '/sync/add-to-list', data: { [key]: [item] } };
  }

  if (event.action === 'libraryRemove') {
    return { path: '/sync/history/remove', data: { [key]: [item] } };
  }

  if (event.action === 'watched') {
    if (!movie) {
      if (event.episodes.length) {
        item.seasons = buildSimklSeasons(event.episodes);
      } else {
        item.status = 'completed';
      }
    }
    return { path: '/sync/history', data: { [key]: [item] } };
  }

  if (!movie && event.episodes.length) {
    item.seasons = buildSimklSeasons(event.episodes);
  }
  return { path: '/sync/history/remove', data: { [key]: [item] } };
}

export async function syncSimklLibraryEvent(
  event: LibraryEvent,
  ids: Partial<IDs>,
  userConfig: SimklUserSettings,
): Promise<void> {
  if (!userConfig.auth) {
    throw new Error('No user config! This should not happen!');
  }
  const payload = buildListPayload(event, buildSimklIds(ids));
  if (!payload) {
    return;
  }
  await postSimkl({
    path: payload.path,
    auth: userConfig.auth,
    data: payload.data,
  });
}
