import { getKitsuCurrentUser } from '~/utils/receivers/kitsu/api/current-user';
import { syncKitsuMetaObject } from '~/utils/receivers/kitsu/api/sync';
import type { KitsuCatalogStatus } from '~/utils/receivers/kitsu/types/catalog/catalog-status';
import type { KitsuUserSettings } from '~/utils/receivers/kitsu/types/user-settings';

import type { SyncDiffEntry } from '../diff-library';
import { type SyncStatus, getSyncProgress } from '../library-item';
import { resolveKitsuId } from './ids';

const STATUSES: Record<SyncStatus, KitsuCatalogStatus> = {
  watching: 'current',
  planned: 'planned',
  completed: 'completed',
  paused: 'on_hold',
  dropped: 'dropped',
};

export async function syncKitsuItem(
  entry: SyncDiffEntry,
  config: KitsuUserSettings,
): Promise<void> {
  const ids = entry.target
    ? { ...entry.item.ids, ...entry.target.ids }
    : entry.item.ids;
  const id = await resolveKitsuId(ids);
  if (!id) {
    throw new Error('No Kitsu ID found.');
  }
  const currentUser = await getKitsuCurrentUser(config);
  const rawProgress = getSyncProgress(entry.item);
  const total = entry.target?.totalEpisodes ?? entry.item.totalEpisodes;
  const progress = total ? Math.min(rawProgress, total) : rawProgress;
  await syncKitsuMetaObject(
    id,
    STATUSES[entry.item.status],
    progress > 0 ? { season: 1, episode: progress } : undefined,
    config,
    currentUser,
    entry.target?.entryId,
  );
}
