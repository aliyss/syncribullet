import type { UserSettings } from '~/utils/receiver/types/user-settings/settings';

import type { SimklAuth } from './auth';
import type { SimklMCIT } from './manifest';

export type SimklUserSettings = UserSettings<SimklMCIT> & {
  auth?: SimklAuth;
};
