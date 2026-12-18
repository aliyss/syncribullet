import { Importers } from '~/utils/importer/types/importers';
import { Receivers } from '~/utils/receiver/types/receivers';
import type { AnilistUserSettings } from '~/utils/receivers/anilist/types/user-settings';
import type { KitsuUserSettings } from '~/utils/receivers/kitsu/types/user-settings';
import type { MDBListUserSettings } from '~/utils/receivers/mdblist/types/user-settings';
import type { SimklUserSettings } from '~/utils/receivers/simkl/types/user-settings';

import type { SyncDiffEntry } from './diff-library';
import type { SyncService } from './library-item';
import { SYNC_SERVICE_NAMES } from './library-item';
import type { SyncServiceConfig } from './load-library';
import type { StremioSyncConfig } from './load/stremio';
import { syncAnilistItem } from './targets/anilist';
import { syncKitsuItem } from './targets/kitsu';
import { syncMDBListItem } from './targets/mdblist';
import { syncSimklItem } from './targets/simkl';
import { syncStremioItem } from './targets/stremio';

export type SyncRunResult = {
  synced: number;
  skipped: string[];
  failed: string[];
};

export async function syncLibraryEntry(
  service: SyncService,
  config: SyncServiceConfig,
  entry: SyncDiffEntry,
): Promise<void> {
  if (!config.auth) {
    throw new Error(`Connect ${SYNC_SERVICE_NAMES[service]} first.`);
  }

  switch (service) {
    case Receivers.ANILIST:
      await syncAnilistItem(entry, config as AnilistUserSettings);
      break;
    case Receivers.KITSU:
      await syncKitsuItem(entry, config as KitsuUserSettings);
      break;
    case Receivers.SIMKL:
      await syncSimklItem(entry, config as SimklUserSettings);
      break;
    case Receivers.MDBLIST:
      await syncMDBListItem(entry, config as MDBListUserSettings);
      break;
    case Importers.STREMIO:
      await syncStremioItem(entry, config as StremioSyncConfig);
      break;
    default:
      throw new Error(
        `${SYNC_SERVICE_NAMES[service]} does not support library sync yet.`,
      );
  }
}
