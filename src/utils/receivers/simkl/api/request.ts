import { axiosInstance } from '~/utils/axios/cache';

import type { SimklAuth } from '../types/auth';
import { getSimklAccessToken } from './auth';
import { createSimklHeaders } from './headers';
import { createSimklUrl } from './url';

export type SimklPostInput = {
  path: string;
  auth: SimklAuth;
  data: unknown;
  query?: Record<string, string | number | undefined>;
};

type SimklErrorBody = {
  error?: string;
};

async function sendSimklPost<T>(input: SimklPostInput, accessToken: string) {
  return axiosInstance<T | SimklErrorBody>(
    createSimklUrl(input.path, input.auth.client_id, input.query),
    {
      method: 'POST',
      headers: createSimklHeaders({ access_token: accessToken }),
      data: input.data,
      validateStatus: () => true,
    },
  );
}

export async function postSimkl<T>(
  input: SimklPostInput,
): Promise<T | undefined> {
  let accessToken = await getSimklAccessToken(input.auth);
  let response = await sendSimklPost<T>(input, accessToken);
  if (response.status === 401 && input.auth.refresh_token) {
    accessToken = await getSimklAccessToken(input.auth, {
      forceRefresh: true,
    });
    response = await sendSimklPost<T>(input, accessToken);
  }
  if (response.status >= 200 && response.status < 300) {
    return response.data as T;
  }
  if (response.status === 409) {
    return undefined;
  }
  const errorBody = response.data as SimklErrorBody | undefined;
  if (errorBody?.error?.toLowerCase() === 'rate_limit') {
    return undefined;
  }
  throw new Error(`Simkl API returned status ${response.status}.`);
}
