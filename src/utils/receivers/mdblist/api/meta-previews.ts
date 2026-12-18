import { axiosCache } from '~/utils/axios/cache';

import {
  MDBListCatalogStatus,
  type MDBListCatalogStatus as MDBListCatalogStatusType,
} from '../types/catalog/catalog-status';
import { MDBListCatalogType } from '../types/catalog/catalog-type';
import type { MDBListLibrary } from '../types/mdblist-library';
import type { MDBListUserSettings } from '../types/user-settings';
import { buildMDBListCatalogRequest } from './catalog-response';

/**
 * Fetch full media info by MDBList ID to get all IDs (IMDB, TMDB, TVDB, etc.)
 * Used to enrich Up Next items that only have MDBList IDs
 */
async function getMDBListMediaInfo(
  mdblistId: string,
  mediaType: 'movie' | 'show',
  apikey: string,
): Promise<{
  imdb?: string;
  tmdb?: number;
  tvdb?: number;
  trakt?: number;
} | null> {
  try {
    const url = `https://api.mdblist.com/mdblist/${mediaType}/${mdblistId}?apikey=${apikey}`;
    const response = await axiosCache(url, {
      id: `mdblist-media-info-${mediaType}-${mdblistId}`,
      method: 'GET',
      cache: {
        ttl: 1000 * 60 * 20, // 20 minutes (same as catalog cache)
        interpretHeader: false,
        staleIfError: 60 * 60 * 5, // 5 hours
      },
    });

    const data = await response.data;
    return {
      imdb: data.ids?.imdb,
      tmdb: data.ids?.tmdb,
      tvdb: data.ids?.tvdb,
      trakt: data.ids?.trakt,
    };
  } catch (e) {
    console.error(`Failed to fetch MDBList media info for ${mdblistId}:`, e);
    return null;
  }
}

export async function getMDBListMetaPreviews(
  type: MDBListCatalogType,
  status: MDBListCatalogStatusType,
  userConfig: MDBListUserSettings,
): Promise<MDBListLibrary> {
  if (!userConfig.auth) {
    throw new Error('No user config! This should not happen!');
  }

  let url = '';

  try {
    // Map catalog status to API endpoint
    const request = buildMDBListCatalogRequest(status, userConfig.auth.apikey);
    url = request.url;

    const response = await axiosCache(url, {
      id: `mdblist-${type}-${status}-${userConfig.auth.apikey}`,
      method: 'GET',
      cache: {
        ttl: 1000 * 60 * 20, // 20 minutes
        interpretHeader: false,
        staleIfError: 60 * 60 * 5, // 5 hours
      },
    });

    const transformedData = request.transform(await response.data);

    // Enrich Up Next items with IMDB IDs via MDBList media info endpoint
    if (status === MDBListCatalogStatus.UPNEXT && userConfig.auth) {
      const enrichmentPromises = transformedData.shows.map(async (show) => {
        // Only enrich if we have MDBList ID but no IMDB ID
        if (show.mdblist_id && !show.imdb_id && userConfig.auth) {
          const mediaInfo = await getMDBListMediaInfo(
            show.mdblist_id,
            'show',
            userConfig.auth.apikey,
          );

          if (mediaInfo) {
            // Update with all available IDs from media info
            if (mediaInfo.imdb) show.imdb_id = mediaInfo.imdb;
            if (mediaInfo.tvdb) show.tvdb_id = mediaInfo.tvdb;
            if (mediaInfo.tmdb) show.tmdb_id = mediaInfo.tmdb;
          }
        }
        return show;
      });

      // Wait for all enrichment to complete
      transformedData.shows = await Promise.all(enrichmentPromises);
    }

    // Filter by type if specified
    if (type === MDBListCatalogType.MOVIES) {
      return {
        movies: transformedData.movies,
        shows: [],
      };
    } else if (type === MDBListCatalogType.SHOWS) {
      return {
        movies: [],
        shows: transformedData.shows,
      };
    }

    return transformedData;
  } catch (e) {
    console.error('Failed to fetch MDBList catalog data:', {
      type,
      status,
      url,
      error: e,
      message: e instanceof Error ? e.message : String(e),
      stack: e instanceof Error ? e.stack : undefined,
    });
    return {
      movies: [],
      shows: [],
    };
  }
}
