import { axiosInstance } from '~/utils/axios/cache';
import { hashString } from '~/utils/helpers/hash';

import type { SimklAuth } from '../types/auth';
import { createSimklOAuthHeaders } from './headers';
import { createSimklUrl } from './url';

type SimklTokenResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
};

type CachedSimklToken = {
  accessToken: string;
  expiresAt: number;
};

const TOKEN_MAX_KEYS = 200;
const TOKEN_EXPIRY_MARGIN_MS = 60 * 1000;

const tokenCache = new Map<string, CachedSimklToken>();
const tokenRequests = new Map<string, Promise<string>>();

function cacheToken(key: string, token: CachedSimklToken): void {
  if (!tokenCache.has(key) && tokenCache.size >= TOKEN_MAX_KEYS) {
    const oldest = tokenCache.keys().next().value;
    if (oldest) {
      tokenCache.delete(oldest);
    }
  }
  tokenCache.set(key, token);
}

async function requestRefreshedToken(
  auth: SimklAuth,
): Promise<CachedSimklToken> {
  if (!auth.refresh_token) {
    throw new Error('No Simkl refresh token.');
  }
  const response = await axiosInstance<SimklTokenResponse>(
    createSimklUrl('/oauth2/token', auth.client_id),
    {
      method: 'POST',
      headers: createSimklOAuthHeaders(),
      data: new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: auth.client_id,
        refresh_token: auth.refresh_token,
      }),
      validateStatus: () => true,
    },
  );
  if (
    response.status < 200 ||
    response.status >= 300 ||
    !response.data.access_token
  ) {
    throw new Error('Failed to refresh the Simkl token.');
  }
  return {
    accessToken: response.data.access_token,
    expiresAt: Date.now() + (response.data.expires_in ?? 0) * 1000,
  };
}

export async function getSimklAccessToken(
  auth: SimklAuth,
  options: { forceRefresh?: boolean } = {},
): Promise<string> {
  if (!auth.refresh_token) {
    if (!auth.access_token) {
      throw new Error('No Simkl access token.');
    }
    return auth.access_token;
  }
  const key = hashString(auth.refresh_token);
  if (options.forceRefresh) {
    tokenCache.delete(key);
  }
  const cached = tokenCache.get(key);
  if (cached && cached.expiresAt > Date.now() + TOKEN_EXPIRY_MARGIN_MS) {
    return cached.accessToken;
  }
  if (
    !options.forceRefresh &&
    auth.access_token &&
    (auth.expires_at ?? 0) > Date.now() + TOKEN_EXPIRY_MARGIN_MS
  ) {
    return auth.access_token;
  }
  const inflight = tokenRequests.get(key);
  if (inflight) {
    return inflight;
  }
  const request = requestRefreshedToken(auth)
    .then((token) => {
      cacheToken(key, token);
      return token.accessToken;
    })
    .finally(() => {
      tokenRequests.delete(key);
    });
  tokenRequests.set(key, request);
  return request;
}
