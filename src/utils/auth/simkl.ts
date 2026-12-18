import { axiosInstance } from '~/utils/axios/cache';

import {
  createSimklOAuthHeaders,
  createSimklUserAgent,
} from '../receivers/simkl/api/headers';
import { createSimklUrl } from '../receivers/simkl/api/url';
import type {
  SimklCodeResult,
  SimklPollResult,
} from '../receivers/simkl/types/auth';

type SimklDeviceResponse = {
  device_code?: string;
  user_code?: string;
  verification_uri?: string;
  verification_uri_complete?: string;
  verification_url?: string;
  expires_in?: number;
  interval?: number;
  access_token?: string;
  refresh_token?: string;
  error?: string;
};

export async function requestSimklCode(input: {
  clientId: string;
  redirectUrl?: string;
}): Promise<SimklCodeResult> {
  const v2 = await axiosInstance<SimklDeviceResponse>(
    createSimklUrl('/oauth2/device', input.clientId),
    {
      method: 'POST',
      headers: createSimklOAuthHeaders(),
      data: new URLSearchParams({
        client_id: input.clientId,
        scope: 'media:read media:write',
      }),
      validateStatus: () => true,
    },
  );
  if (v2.status >= 200 && v2.status < 300 && v2.data.user_code) {
    return {
      flow: 'v2',
      client_id: input.clientId,
      user_code: v2.data.user_code,
      device_code: v2.data.device_code,
      verification_uri: v2.data.verification_uri ?? 'https://simkl.com/pin',
      verification_uri_complete: v2.data.verification_uri_complete,
      expires_in: v2.data.expires_in,
      interval: v2.data.interval,
    };
  }

  const v1 = await axiosInstance<SimklDeviceResponse>(
    createSimklUrl('/oauth/pin', input.clientId, {
      redirect: input.redirectUrl,
    }),
    {
      method: 'GET',
      headers: { 'User-Agent': createSimklUserAgent() },
      validateStatus: () => true,
    },
  );
  if (v1.status < 200 || v1.status >= 300 || !v1.data.user_code) {
    throw new Error('Failed to request a Simkl code.');
  }
  const verificationUri =
    v1.data.verification_uri ??
    v1.data.verification_url ??
    'https://simkl.com/pin';
  return {
    flow: 'v1',
    client_id: input.clientId,
    user_code: v1.data.user_code,
    device_code: v1.data.device_code,
    verification_uri: verificationUri,
    verification_url: verificationUri,
    expires_in: v1.data.expires_in,
    interval: v1.data.interval,
  };
}

export async function pollSimklCode(input: {
  flow: 'v1' | 'v2';
  clientId: string;
  userCode: string;
  deviceCode?: string;
}): Promise<SimklPollResult> {
  if (input.flow === 'v2') {
    if (!input.deviceCode) {
      return { status: 'expired' };
    }
    const response = await axiosInstance<SimklDeviceResponse>(
      createSimklUrl('/oauth2/token', input.clientId),
      {
        method: 'POST',
        headers: createSimklOAuthHeaders(),
        data: new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
          client_id: input.clientId,
          device_code: input.deviceCode,
        }),
        validateStatus: () => true,
      },
    );
    if (response.status === 200 && response.data.access_token) {
      return {
        status: 'ok',
        auth: {
          access_token: response.data.access_token,
          client_id: input.clientId,
          refresh_token: response.data.refresh_token,
          expires_at: Date.now() + (response.data.expires_in ?? 0) * 1000,
        },
      };
    }
    if (
      response.data.error === 'authorization_pending' ||
      response.data.error === 'slow_down'
    ) {
      return { status: 'pending' };
    }
    return { status: 'expired' };
  }

  const response = await axiosInstance<SimklDeviceResponse>(
    createSimklUrl(
      `/oauth/pin/${encodeURIComponent(input.userCode)}`,
      input.clientId,
    ),
    {
      method: 'GET',
      headers: { 'User-Agent': createSimklUserAgent() },
      validateStatus: () => true,
    },
  );
  if (response.status === 200 && response.data.access_token) {
    return {
      status: 'ok',
      auth: {
        access_token: response.data.access_token,
        client_id: input.clientId,
      },
    };
  }
  if (response.data.user_code) {
    return { status: 'expired' };
  }
  return { status: 'pending' };
}
