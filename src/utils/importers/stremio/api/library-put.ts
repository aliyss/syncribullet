import { axiosInstance } from '~/utils/axios/cache';

import type { ImporterStremioMCIT } from '../types/manifest';

export async function putStremioLibraryItems(
  auth: ImporterStremioMCIT['auth'],
  changes: Record<string, unknown>[],
): Promise<void> {
  if (!auth?.authKey) {
    throw new Error('No Stremio auth provided.');
  }
  const response = await axiosInstance(
    'https://api.strem.io/api/datastorePut',
    {
      method: 'POST',
      data: {
        authKey: auth.authKey,
        collection: 'libraryItem',
        changes,
      },
    },
  );
  const error = response.data?.error as { message?: string } | undefined;
  if (error) {
    throw new Error(error.message || 'Stremio library update failed.');
  }
}
