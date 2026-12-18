import { version } from '../../../../../package.json';

export const SIMKL_BASE_URL = 'https://api.simkl.com';
export const SIMKL_APP_NAME = 'syncribullet';
export const SIMKL_APP_VERSION = version;

export function createSimklUrl(
  path: string,
  clientId?: string,
  query: Record<string, string | number | undefined> = {},
): string {
  const params = new URLSearchParams();
  if (clientId) {
    params.set('client_id', clientId);
    params.set('app-name', SIMKL_APP_NAME);
    params.set('app-version', SIMKL_APP_VERSION);
  }
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }
  const search = params.toString();
  return `${SIMKL_BASE_URL}${path}${search ? `?${search}` : ''}`;
}
