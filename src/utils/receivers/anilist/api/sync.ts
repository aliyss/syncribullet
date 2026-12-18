import { axiosInstance } from '~/utils/axios/cache';

import type { AnilistCatalogStatus } from '../types/catalog/catalog-status';
import type { AnilistUserSettings } from '../types/user-settings';
import { ANILIST_BASE_URL } from './url';

type AnilistErrorData = {
  errors?: {
    message?: string;
    validation?: Record<string, string[]>;
  }[];
};

function describeAnilistError(data: unknown): string | undefined {
  const error = (data as AnilistErrorData | undefined)?.errors?.[0];
  if (!error) {
    return undefined;
  }
  if (error.validation) {
    return Object.values(error.validation).flat().join(' ');
  }
  return error.message;
}

function anilistError(error: unknown): Error {
  if ((error as Error).name === 'AbortError') {
    return new Error(`Request timed out after ${5000}ms`);
  }
  const responseData = (
    error as {
      response?: { data?: unknown };
    }
  ).response?.data;
  const detail = describeAnilistError(responseData);
  if (detail === 'Invalid token') {
    return new Error('AniList token is invalid or expired. Reconnect AniList.');
  }
  if (detail) {
    return new Error(`AniList API error: ${detail}`);
  }
  return new Error((error as Error).message);
}

export const syncAnilistMetaObject = async (
  id: number,
  status: AnilistCatalogStatus,
  count:
    | {
        season: number;
        episode: number;
      }
    | undefined,
  userConfig: AnilistUserSettings,
): Promise<void> => {
  if (!userConfig.auth) {
    throw new Error('No user config! This should not happen!');
  }

  const progress = count?.episode;
  const type = progress === undefined ? 'Int' : 'Int';
  const variables: Record<string, unknown> = {
    mediaId: id,
    status: status,
  };
  const args = ['mediaId:$mediaId', 'status:$status'];
  const declarations = ['$mediaId:Int', '$status:MediaListStatus'];
  if (progress !== undefined) {
    variables.progress = progress;
    args.push('progress:$progress');
    declarations.push(`$progress:${type}`);
  }
  const query = `mutation(${declarations.join(', ')}) {
    SaveMediaListEntry(${args.join(', ')}) {
      id
      mediaId
      status
      progress
    }
  }`;

  try {
    const response = await axiosInstance(ANILIST_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${userConfig.auth.access_token}`,
      },
      data: {
        query,
        variables,
      },
    });
    return await response.data.data;
  } catch (error) {
    throw anilistError(error);
  }
};

const deleteMutation = `#graphql
  mutation($id:Int) {
    DeleteMediaListEntry(id:$id) { deleted }
  }
`;

export const deleteAnilistMetaObject = async (
  id: number,
  userConfig: AnilistUserSettings,
): Promise<void> => {
  if (!userConfig.auth) {
    throw new Error('No user config! This should not happen!');
  }

  try {
    const response = await axiosInstance(ANILIST_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${userConfig.auth.access_token}`,
      },
      data: { query: deleteMutation, variables: { id } },
    });
    return await response.data.data;
  } catch (error) {
    throw anilistError(error);
  }
};
