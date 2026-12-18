import { ManifestReceiverTypes } from '~/utils/manifest';
import { Receivers } from '~/utils/receiver/types/receivers';
import type { MDBListUserSettings } from '~/utils/receivers/mdblist/types/user-settings';

import type { SyncLibraryItem } from '../library-item';
import {
  enrichIds,
  loadDropped,
  loadHistory,
  loadUpnext,
  loadWatchlist,
} from './mdblist-fetch';
import {
  type RankedItem,
  itemKey,
  mapRawIds,
  mapWatchlistIds,
  mergeItem,
} from './mdblist-map';

function addHistoryMovies(
  map: Map<string, RankedItem>,
  history: Awaited<ReturnType<typeof loadHistory>>,
): void {
  for (const entry of history.movies) {
    const movie = entry.movie;
    if (!movie) continue;
    mergeItem(
      map,
      {
        service: Receivers.MDBLIST,
        ids: mapRawIds(movie.ids),
        title: movie.title || 'MDBList item',
        type: ManifestReceiverTypes.MOVIE,
        status: 'completed',
        progress: 1,
        updatedAt: entry.last_watched_at,
        poster: movie.poster,
      },
      1,
    );
  }
}

function addHistoryShows(
  map: Map<string, RankedItem>,
  history: Awaited<ReturnType<typeof loadHistory>>,
): void {
  const watchedEpisodes = new Map<string, number>();
  for (const entry of history.episodes) {
    const show = entry.show;
    if (!show) continue;
    const ids = mapRawIds(show.ids);
    const key = itemKey(ids, show.title ?? '');
    watchedEpisodes.set(key, (watchedEpisodes.get(key) ?? 0) + 1);
  }
  for (const entry of history.shows) {
    const show = entry.show;
    if (!show) continue;
    const ids = mapRawIds(show.ids);
    const total = show.total_aired_episodes ?? show.total_episodes;
    const count = watchedEpisodes.get(itemKey(ids, show.title ?? '')) ?? 0;
    mergeItem(
      map,
      {
        service: Receivers.MDBLIST,
        ids,
        title: show.title || 'MDBList item',
        type: ManifestReceiverTypes.SERIES,
        status: 'completed',
        progress: count || total || 0,
        totalEpisodes: total,
        updatedAt: entry.last_watched_at,
        poster: show.poster,
      },
      1,
    );
  }
}

export async function loadMDBListLibrary(
  config: MDBListUserSettings,
): Promise<SyncLibraryItem[]> {
  if (!config.auth) {
    throw new Error('Connect MDBList first.');
  }
  const apikey = config.auth.apikey;
  const [watchlist, history, upnext, dropped] = await Promise.all([
    loadWatchlist(apikey),
    loadHistory(apikey),
    loadUpnext(apikey),
    loadDropped(apikey),
  ]);
  const map = new Map<string, RankedItem>();
  addHistoryMovies(map, history);
  addHistoryShows(map, history);

  for (const item of watchlist) {
    mergeItem(
      map,
      {
        service: Receivers.MDBLIST,
        ids: mapWatchlistIds(item),
        title: item.title || 'MDBList item',
        type:
          item.mediatype === 'movie'
            ? ManifestReceiverTypes.MOVIE
            : ManifestReceiverTypes.SERIES,
        status: 'planned',
        progress: 0,
        updatedAt: item.watchlist_at ?? item.created_at,
        poster: item.poster,
      },
      2,
    );
  }

  for (const entry of dropped) {
    const show = entry.show;
    if (!show) continue;
    mergeItem(
      map,
      {
        service: Receivers.MDBLIST,
        ids: mapRawIds(show.ids),
        title: show.title || 'MDBList item',
        type: ManifestReceiverTypes.SERIES,
        status: 'dropped',
        progress: 0,
        updatedAt: entry.dropped_at,
        poster: show.poster,
      },
      3,
    );
  }

  const enrichedUpnext = await Promise.all(
    upnext.map(async (entry) => ({
      entry,
      ids: mapRawIds(await enrichIds(entry.show.ids, apikey)),
    })),
  );
  for (const { entry, ids } of enrichedUpnext) {
    mergeItem(
      map,
      {
        service: Receivers.MDBLIST,
        ids,
        title: entry.show.title || 'MDBList item',
        type: ManifestReceiverTypes.SERIES,
        status: 'watching',
        progress: entry.progress?.watched_episode_count ?? 0,
        totalEpisodes: entry.progress?.total_episode_count,
        updatedAt: entry.last_watched_at,
        poster: entry.show.poster,
      },
      4,
    );
  }

  return Array.from(map.values()).map((entry) => entry.item);
}
