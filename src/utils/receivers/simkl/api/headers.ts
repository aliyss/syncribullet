import type { SimklAuth } from '../types/auth';
import { SIMKL_APP_NAME, SIMKL_APP_VERSION } from './url';

export function createSimklUserAgent(): string {
  return `${SIMKL_APP_NAME}/${SIMKL_APP_VERSION}`;
}

export function createSimklHeaders(auth: Pick<SimklAuth, 'access_token'>): {
  'Content-Type': string;
  Authorization: string;
  'User-Agent': string;
} {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${auth.access_token}`,
    'User-Agent': createSimklUserAgent(),
  };
}

export function createSimklOAuthHeaders(): {
  'Content-Type': string;
  'User-Agent': string;
} {
  return {
    'Content-Type': 'application/x-www-form-urlencoded',
    'User-Agent': createSimklUserAgent(),
  };
}
