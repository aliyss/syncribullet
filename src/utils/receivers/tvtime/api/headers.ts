import type { TVTimeUserSettings } from '../types/user-settings';

export function createTVTimeHeaders(
  auth: TVTimeUserSettings['auth'],
  limit?: string,
  lastKey?: string,
): {
  'content-type': null;
  locale: string;
  'country-code': string;
  Accept: string;
  'client-version': string;
  authorization: string | undefined;
  'Page-Limit': string | undefined;
  'Page-Last-Key': string | undefined;
} {
  return {
    'content-type': null,
    locale: 'en',
    'country-code': 'us',
    Accept: 'application/vnd.api+json',
    'client-version': '10.7.1',
    authorization: auth ? `Bearer ${auth.access_token}` : undefined,
    'Page-Limit': limit,
    'Page-Last-Key': lastKey,
  };
}
