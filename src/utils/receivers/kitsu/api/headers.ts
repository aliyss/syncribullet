import type { KitsuUserSettings } from '../types/user-settings';

export function createKitsuHeaders(auth: KitsuUserSettings['auth']): {
  'Content-Type': string;
  Accept: string;
  'User-Agent': string;
  Authorization: string | undefined;
} {
  return {
    'Content-Type': 'application/vnd.api+json',
    Accept: 'application/vnd.api+json',
    'User-Agent': 'syncribullet',
    Authorization: auth ? `Bearer ${auth.access_token}` : undefined,
  };
}
