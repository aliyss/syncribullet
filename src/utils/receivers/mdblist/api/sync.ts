import { axiosInstance } from '~/utils/axios/cache';
import type { MediaCount } from '~/utils/events/event';
import { ManifestReceiverTypes } from '~/utils/manifest';
import type { IDs } from '~/utils/receiver/types/id';

import type { MDBListUserSettings } from '../types/user-settings';
import { resolveMDBListIds } from './ids';

type MDBListIds = Record<string, string | number>;

function buildIds(ids: Partial<IDs>, type: ManifestReceiverTypes): MDBListIds {
  const result: MDBListIds = {};
  if (ids.imdb) result.imdb = ids.imdb;
  if (ids.tmdb !== undefined) result.tmdb = Number(ids.tmdb);
  if (ids.trakt !== undefined) result.trakt = Number(ids.trakt);
  if (ids.mdblist !== undefined) result.mdblist = String(ids.mdblist);
  if (type === ManifestReceiverTypes.MOVIE) {
    if (ids.kitsu !== undefined) result.kitsu = Number(ids.kitsu);
  } else if (ids.tvdb !== undefined) {
    result.tvdb = Number(ids.tvdb);
  }
  return result;
}

async function requireIds(
  ids: Partial<IDs>,
  type: ManifestReceiverTypes,
): Promise<MDBListIds> {
  const resolved = await resolveMDBListIds(ids, type);
  const result = buildIds(resolved, type);
  if (!Object.keys(result).length) {
    throw new Error('No MDBList-compatible IDs found.');
  }
  return result;
}

function buildSeasons(
  episodes: MediaCount[],
): { number: number; episodes: { number: number }[] }[] {
  const seasons = new Map<number, Set<number>>();
  for (const count of episodes) {
    const list = seasons.get(count.season) ?? new Set<number>();
    list.add(count.episode);
    seasons.set(count.season, list);
  }
  return Array.from(seasons.entries()).map(([number, list]) => ({
    number,
    episodes: Array.from(list)
      .sort((a, b) => a - b)
      .map((episode) => ({ number: episode })),
  }));
}

async function postMDBList(
  path: string,
  apikey: string,
  data: unknown,
): Promise<void> {
  try {
    await axiosInstance(`https://api.mdblist.com${path}`, {
      method: 'POST',
      params: { apikey },
      data,
    });
  } catch (e) {
    console.error(e);
    throw new Error('Failed to sync data to MDBList API!');
  }
}

function requireConfig(userConfig: MDBListUserSettings): string {
  if (!userConfig.auth) {
    throw new Error('No user config! This should not happen!');
  }
  return userConfig.auth.apikey;
}

export async function addMDBListWatchlist(
  ids: Partial<IDs>,
  type: ManifestReceiverTypes,
  userConfig: MDBListUserSettings,
): Promise<void> {
  const apikey = requireConfig(userConfig);
  const mdbIds = await requireIds(ids, type);
  const key = type === ManifestReceiverTypes.MOVIE ? 'movies' : 'shows';
  await postMDBList('/watchlist/items/add', apikey, { [key]: [mdbIds] });
}

export async function removeMDBListWatchlist(
  ids: Partial<IDs>,
  type: ManifestReceiverTypes,
  userConfig: MDBListUserSettings,
): Promise<void> {
  const apikey = requireConfig(userConfig);
  const mdbIds = await requireIds(ids, type);
  const key = type === ManifestReceiverTypes.MOVIE ? 'movies' : 'shows';
  await postMDBList('/watchlist/items/remove', apikey, { [key]: [mdbIds] });
}

export async function markMDBListWatched(
  ids: Partial<IDs>,
  type: ManifestReceiverTypes,
  episodes: MediaCount[] | undefined,
  userConfig: MDBListUserSettings,
): Promise<void> {
  const apikey = requireConfig(userConfig);
  const mdbIds = await requireIds(ids, type);
  const data =
    type === ManifestReceiverTypes.MOVIE
      ? { movies: [{ ids: mdbIds, watched_at: new Date().toISOString() }] }
      : {
          shows: [
            {
              ids: mdbIds,
              ...(episodes?.length ? { seasons: buildSeasons(episodes) } : {}),
            },
          ],
        };
  await postMDBList('/sync/watched', apikey, data);
}

export async function removeMDBListWatched(
  ids: Partial<IDs>,
  type: ManifestReceiverTypes,
  episodes: MediaCount[] | undefined,
  userConfig: MDBListUserSettings,
): Promise<void> {
  const apikey = requireConfig(userConfig);
  const mdbIds = await requireIds(ids, type);
  const data =
    type === ManifestReceiverTypes.MOVIE
      ? { movies: [{ ids: mdbIds }] }
      : {
          shows: [
            {
              ids: mdbIds,
              ...(episodes?.length ? { seasons: buildSeasons(episodes) } : {}),
            },
          ],
        };
  await postMDBList('/sync/watched/remove', apikey, data);
}

export async function dropMDBListShow(
  ids: Partial<IDs>,
  userConfig: MDBListUserSettings,
): Promise<void> {
  const apikey = requireConfig(userConfig);
  const mdbIds = await requireIds(ids, ManifestReceiverTypes.SERIES);
  await postMDBList('/sync/dropped', apikey, {
    shows: [{ ids: mdbIds, dropped_at: new Date().toISOString() }],
  });
}

export async function removeMDBListDroppedShow(
  ids: Partial<IDs>,
  userConfig: MDBListUserSettings,
): Promise<void> {
  const apikey = requireConfig(userConfig);
  const mdbIds = await requireIds(ids, ManifestReceiverTypes.SERIES);
  await postMDBList('/sync/dropped/remove', apikey, {
    shows: [{ ids: mdbIds }],
  });
}

export async function syncMDBListMetaObject(
  ids: {
    ids: Partial<IDs>;
    count: { season: number; episode: number } | undefined;
  },
  userConfig: MDBListUserSettings,
): Promise<void> {
  const apikey = requireConfig(userConfig);
  const type = ids.count
    ? ManifestReceiverTypes.SERIES
    : ManifestReceiverTypes.MOVIE;
  const mdbIds = await requireIds(ids.ids, type);
  const data = ids.count
    ? {
        shows: [
          {
            ids: mdbIds,
            seasons: [buildSeasons([ids.count])[0]],
          },
        ],
      }
    : { movies: [{ ids: mdbIds, watched_at: new Date().toISOString() }] };
  await postMDBList('/sync/watched', apikey, data);
}
