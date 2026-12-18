import { syncAnilistMetaObject } from '~/utils/receivers/anilist/api/sync';
import type { AnilistCatalogStatus } from '~/utils/receivers/anilist/types/catalog/catalog-status';
import type { AnilistUserSettings } from '~/utils/receivers/anilist/types/user-settings';

import type { SyncDiffEntry } from '../diff-library';
import { type SyncStatus, getSyncProgress } from '../library-item';
import { resolveAnilistId } from './ids';

const STATUSES: Record<SyncStatus, AnilistCatalogStatus> = {
  watching: 'CURRENT',
  planned: 'PLANNING',
  completed: 'COMPLETED',
  paused: 'PAUSED',
  dropped: 'DROPPED',
};

export async function syncAnilistItem(
  entry: SyncDiffEntry,
  config: AnilistUserSettings,
): Promise<void> {
  const ids = entry.target
    ? { ...entry.item.ids, ...entry.target.ids }
    : entry.item.ids;
  const id = await resolveAnilistId(ids);
  if (!id) {
    throw new Error('No AniList ID found.');
  }
  const rawProgress = getSyncProgress(entry.item);
  const total = entry.target?.totalEpisodes ?? entry.item.totalEpisodes;
  const progress = total ? Math.min(rawProgress, total) : rawProgress;
  await syncAnilistMetaObject(
    id,
    STATUSES[entry.item.status],
    progress > 0 ? { season: 1, episode: progress } : undefined,
    config,
  );
}
