import { axiosCache } from '~/utils/axios/cache';

import type { KitsuCatalogStatus } from '../types/catalog/catalog-status';
import type { KitsuCurrentUser } from '../types/kitsu/user';
import type { KitsuUserSettings } from '../types/user-settings';
import { createKitsuHeaders } from './headers';
import { KITSU_BASE_URL } from './url';

async function getKitsuEpisodeCount(
  id: number,
  userConfig: KitsuUserSettings,
): Promise<number | undefined> {
  try {
    const response = await axiosCache(
      `${KITSU_BASE_URL}/anime/${id}?fields[anime]=episodeCount`,
      {
        id: `kitsu-anime-episodes-${id}`,
        method: 'GET',
        headers: createKitsuHeaders(userConfig.auth),
        cache: {
          ttl: 1000 * 60 * 60 * 24,
          interpretHeader: false,
          staleIfError: 1000 * 60 * 60 * 5,
        },
      },
    );
    const count = response.data?.data?.attributes?.episodeCount;
    return typeof count === 'number' && count > 0 ? count : undefined;
  } catch {
    return undefined;
  }
}

export const syncKitsuMetaObject = async (
  id: number,
  status: KitsuCatalogStatus | undefined,
  count:
    | {
        season: number;
        episode: number;
      }
    | undefined,
  userConfig: KitsuUserSettings,
  currentUser: KitsuCurrentUser,
  libraryEntryId: string | undefined,
): Promise<void> => {
  let url = `${KITSU_BASE_URL}/library-entries`;
  const episodeCount = await getKitsuEpisodeCount(id, userConfig);
  const progress =
    count?.episode !== undefined && episodeCount
      ? Math.min(count.episode, episodeCount)
      : count?.episode;

  const data = {
    data: {
      attributes: {
        status: status || 'current',
        progress,
      },
      relationships: {
        anime: {
          data: {
            id: id.toString(),
            type: 'anime',
          },
        },
        user: {
          data: {
            id: currentUser.id,
            type: 'users',
          },
        },
      },
      type: 'library-entries',
    },
  } as Record<string, any>;

  let method = 'POST';
  if (libraryEntryId) {
    url += `/${libraryEntryId}`;
    data.data.id = libraryEntryId;
    method = 'PATCH';
  }

  try {
    // Has to be done with fetch because axios or kitsu do something wierd.
    const response = await fetch(url, {
      method: method,
      headers: Object.entries(createKitsuHeaders(userConfig.auth)).map(
        ([key, value]) => [`${key}`, `${value}`] as [string, string],
      ),
      body: JSON.stringify(data),
    });

    if (response.status >= 200 && response.status < 300) {
      try {
        return await response.json();
      } catch {
        return;
      }
    } else {
      const text = await response.text();
      let detail = '';
      try {
        const body = JSON.parse(text) as {
          errors?: { detail?: string; title?: string }[];
        };
        detail = body.errors?.[0]?.detail || body.errors?.[0]?.title || '';
      } catch {
        detail = '';
      }
      const message = detail || response.statusText || 'The api might be down!';
      throw new Error(
        `Kitsu Api returned with a ${response.status} status. ${message}`,
      );
    }
  } catch (error) {
    if ((error as Error).name === 'AbortError') {
      throw new Error(`Request timed out after ${5000}ms`);
    }
    throw new Error((error as Error).message);
  }
};

export const deleteKitsuMetaObject = async (
  libraryEntryId: string,
  userConfig: KitsuUserSettings,
): Promise<void> => {
  const url = `${KITSU_BASE_URL}/library-entries/${libraryEntryId}`;
  try {
    const response = await fetch(url, {
      method: 'DELETE',
      headers: Object.entries(createKitsuHeaders(userConfig.auth)).map(
        ([key, value]) => [`${key}`, `${value}`] as [string, string],
      ),
    });
    if (response.status >= 200 && response.status < 300) {
      return;
    }
    if (response.statusText) {
      throw new Error(
        `Kitsu Api returned with a ${response.status} status. ${response.statusText}`,
      );
    }
    throw new Error(
      `Kitsu Api returned with a ${response.status} status. The api might be down!`,
    );
  } catch (error) {
    if ((error as Error).name === 'AbortError') {
      throw new Error(`Request timed out after ${5000}ms`);
    }
    throw new Error((error as Error).message);
  }
};
