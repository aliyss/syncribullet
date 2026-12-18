import { axiosCache } from '~/utils/axios/cache';

import type { TVTimeCatalogMovieStatus } from '../../types/catalog/catalog-status';
import type { TVTimeLibraryEntryMovie } from '../../types/tvtime/library-entry';
import type { TVTimeLibraryEntryResponse } from '../../types/tvtime/library-entry';
import type { TVTimeUserSettings } from '../../types/user-settings';
import { createTVTimeHeaders } from '../headers';
import { TVTIME_BASE_URL } from '../url';

export const getTVTimeMetaPreviewsMovie = async (
  status: TVTimeCatalogMovieStatus,
  auth: NonNullable<TVTimeUserSettings['auth']>,
  chunk: number,
): Promise<TVTimeLibraryEntryMovie[]> => {
  const sidecar = [
    `o=https://msapi.tvtime.com/prod/v1/tracking/cgw/follows/user/${auth.id}`,
    `entity_type=movie`,
    `sort=watched_date,desc`,
    `filter=${status}`,
  ];

  const pagination = {
    'Page-Limit': `${500}`,
    'Page-Last-Key': ``,
  };

  const url = `${TVTIME_BASE_URL}?${sidecar.join('&')}`;

  try {
    let response;
    let iteration = 0;
    do {
      response = await axiosCache(url, {
        id: `tvtime-movie-${status}-${auth.id}-${pagination['Page-Limit']}-${pagination['Page-Last-Key']}`,
        method: 'GET',
        headers: createTVTimeHeaders(
          auth,
          pagination['Page-Limit'],
          pagination['Page-Last-Key'],
        ),
        cache: {
          ttl: 1000 * 60 * 20,
          interpretHeader: false,
          staleIfError: 1000 * 60 * 5,
        },
      });

      pagination['Page-Last-Key'] = response.headers['Page-Last-Key']
        ? response.headers['Page-Last-Key']
        : '';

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
        !response.data.data ||
        !response.data.data.objects ||
        !response.data.data.objects.length
      ) {
        throw new Error('TVTime Api: No catalog data found!');
      }

      iteration++;
    } while (
      pagination['Page-Last-Key'] &&
      chunk + 500 < (iteration + 1) * 500
    );

    if (
      !response.data ||
      !response.data.data ||
      !response.data.data.objects ||
      !response.data.data.objects.length
    ) {
      throw new Error('TVTime Api: No catalog data found!');
    }

    const data = response.data as TVTimeLibraryEntryResponse;
    return data.data.objects.filter((entry) => entry.filter.includes(status));
  } catch (error) {
    if ((error as Error).name === 'AbortError') {
      throw new Error(`Request timed out after ${5000}ms`);
    }
    throw new Error((error as Error).message);
  }
};
