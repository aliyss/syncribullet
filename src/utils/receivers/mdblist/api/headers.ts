import type { MDBListUserSettings } from '../types/user-settings';

export function createMDBListHeaders(
  _auth: NonNullable<MDBListUserSettings['auth']>,
): { 'Content-Type': string } {
  return {
    'Content-Type': 'application/json',
  };
}
