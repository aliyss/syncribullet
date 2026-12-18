import { Importers } from '~/utils/importer/types/importers';
import { Receivers } from '~/utils/receiver/types/receivers';
import type { AnilistUserSettings } from '~/utils/receivers/anilist/types/user-settings';
import type { KitsuUserSettings } from '~/utils/receivers/kitsu/types/user-settings';
import type { MDBListUserSettings } from '~/utils/receivers/mdblist/types/user-settings';
import type { SimklUserSettings } from '~/utils/receivers/simkl/types/user-settings';

import type { SyncLibraryItem, SyncService } from './library-item';
import { SYNC_SERVICE_NAMES } from './library-item';
import { loadAnilistLibrary } from './load/anilist';
import { loadKitsuLibrary } from './load/kitsu';
import { loadMDBListLibrary } from './load/mdblist';
import { loadSimklLibrary } from './load/simkl';
import type { StremioSyncConfig } from './load/stremio';
import { loadStremioLibrary } from './load/stremio';

export type SyncServiceConfig =
  | AnilistUserSettings
  | KitsuUserSettings
  | SimklUserSettings
  | MDBListUserSettings
  | StremioSyncConfig;

export type SyncServiceInput = {
  service: SyncService;
  config: SyncServiceConfig;
};

export async function loadSyncLibrary(
  service: SyncService,
  config: SyncServiceConfig,
): Promise<SyncLibraryItem[]> {
  if (!config.auth) {
    throw new Error(`Connect ${SYNC_SERVICE_NAMES[service]} first.`);
  }

  switch (service) {
    case Receivers.ANILIST:
      return loadAnilistLibrary(config as AnilistUserSettings);
    case Receivers.KITSU:
      return loadKitsuLibrary(config as KitsuUserSettings);
    case Receivers.SIMKL:
      return loadSimklLibrary(config as SimklUserSettings);
    case Receivers.MDBLIST:
      return loadMDBListLibrary(config as MDBListUserSettings);
    case Importers.STREMIO:
      return loadStremioLibrary(config as StremioSyncConfig);
    default:
      throw new Error(`${SYNC_SERVICE_NAMES[service]} does not support sync.`);
  }
}
