import { axiosCache } from '~/utils/axios/cache';

import type { TVTimeCatalogSeriesStatus } from '../../types/catalog/catalog-status';
import type { TVTimeLibraryEntryShow } from '../../types/tvtime/library-entry';
import type { TVTimeLibraryEntryShowsResponse } from '../../types/tvtime/library-entry';
import type { TVTimeUserSettings } from '../../types/user-settings';
import { createTVTimeHeaders } from '../headers';
import { TVTIME_BASE_URL } from '../url';

export const getTVTimeMetaPreviewsSeries = async (
  status: TVTimeCatalogSeriesStatus,
  auth: NonNullable<TVTimeUserSettings['auth']>,
  iOffset: number,
  iLimit: number,
): Promise<TVTimeLibraryEntryShow[]> => {
  const fields = [
    'id',
    'name',
    'genres',
    'network',
    'status',
    'overview',
    'runtime',
    'episode_count',
    'season_count',
    'rating',
    'runtime',
    'imdb_id',
    'poster',
    'fanart',
    'filters',
    'sorting',
    'watched_episode_count',
    'aired_episode_count',
  ];
  let results: TVTimeLibraryEntryShow[] = [];

  const limit = 500;
  let offset = 0;
  let newOffset = 0;

  do {
    offset = newOffset;
    const sidecar = [
      `o=https://api2.tozelabs.com/v2/user/${auth.id}`,
      `fields=shows.fields(${fields.join(
        ',',
      )}).offset(${offset}).limit(${limit})`,
    ];

    const url = `${TVTIME_BASE_URL}?${sidecar.join('&')}`;
    try {
      const response = await axiosCache(url, {
        id: `tvtime-series-${auth.id}-${offset}-${limit}`,
        method: 'GET',
        headers: createTVTimeHeaders(auth),
        cache: {
          ttl: 1000 * 60 * 20,
          interpretHeader: false,
          staleIfError: 1000 * 60 * 5,
        },
      });

      if (response.status !== 200) {
        if (response.statusText)
          throw new Error(
            `TVTime Api returned with a ${response.status} status. ${response.statusText}`,
          );
        throw new Error(
          `TVTime Api returned with a ${response.status} status. The api might be down!`,
        );
      }

      if (
        !response.data ||
        !response.data.shows ||
        !response.data.shows.length
      ) {
        throw new Error('TVTime Api: No catalog data found!');
      }

      const data = response.data as TVTimeLibraryEntryShowsResponse;
      results = [...results, ...data.shows];
      if (results.length >= limit + offset) {
        newOffset += limit;
      }
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        throw new Error(`Request timed out after ${5000}ms`);
      }
      throw new Error((error as Error).message);
    }
  } while (results.length >= limit + offset);

  return results
    .filter((entry) => {
      return entry.filters.find(
        (x) =>
          x.id === 'progress' &&
          (x.values.includes(status) ||
            (status === 'watching' ? x.values.includes('up_to_date') : false)),
      );
    })
    .map((entry) => {
      entry.type = 'series';
      return entry;
    })
    .slice(iOffset, iOffset + iLimit);
};
