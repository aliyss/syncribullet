import { axiosCache } from '~/utils/axios/cache';

import type { SimklCatalogStatus } from '../types/catalog/catalog-status';
import type { SimklCatalogType } from '../types/catalog/catalog-type';
import type { SimklLibrary } from '../types/simkl/library';
import type { SimklUserSettings } from '../types/user-settings';
import { getSimklAccessToken } from './auth';
import { createSimklHeaders } from './headers';
import { createSimklUrl } from './url';

function isUnauthorized(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('response' in error)) {
    return false;
  }
  const response = (error as { response?: { status?: number } }).response;
  return response?.status === 401;
}

async function requestPreviews(
  type: SimklCatalogType,
  status: SimklCatalogStatus,
  auth: NonNullable<SimklUserSettings['auth']>,
  accessToken: string,
) {
  return axiosCache(
    createSimklUrl(`/sync/all-items/${type}/${status}`, auth.client_id),
    {
      id: `simkl-${type}-${status}-${accessToken}`,
      method: 'GET',
      headers: createSimklHeaders({ access_token: accessToken }),
      cache: {
        ttl: 1000 * 60 * 20,
        interpretHeader: false,
        staleIfError: 60 * 60 * 5,
      },
    },
  );
}

async function fetchPreviews(
  type: SimklCatalogType,
  status: SimklCatalogStatus,
  auth: NonNullable<SimklUserSettings['auth']>,
) {
  const accessToken = await getSimklAccessToken(auth);
  try {
    return await requestPreviews(type, status, auth, accessToken);
  } catch (error) {
    if (!isUnauthorized(error) || !auth.refresh_token) {
      throw error;
    }
    const refreshedToken = await getSimklAccessToken(auth, {
      forceRefresh: true,
    });
    return requestPreviews(type, status, auth, refreshedToken);
  }
}

export async function getSimklMetaPreviews(
  type: SimklCatalogType,
  status: SimklCatalogStatus,
  userConfig: SimklUserSettings,
): Promise<SimklLibrary> {
  if (!userConfig.auth) {
    throw new Error('No user config! This should not happen!');
  }
  try {
    const response = await fetchPreviews(type, status, userConfig.auth);
    return (
      (await response.data) || {
        movies: [],
        shows: [],
      }
    );
  } catch {
    throw new Error('Failed to fetch data from Simkl API!');
  }
}
