import { Importers } from '~/utils/importer/types/importers';
import { ManifestReceiverTypes } from '~/utils/manifest';
import type { IDs } from '~/utils/receiver/types/id';
import { Receivers } from '~/utils/receiver/types/receivers';

export type SyncService =
  | Receivers.ANILIST
  | Receivers.KITSU
  | Receivers.SIMKL
  | Receivers.MDBLIST
  | Importers.STREMIO;

export type SyncStatus =
  | 'watching'
  | 'planned'
  | 'completed'
  | 'paused'
  | 'dropped';

export type SyncLeadMode = 'source' | 'updated' | 'progress';

export type SyncLeadOptions = {
  mode: SyncLeadMode;
  source?: SyncService;
};

export type SyncLibraryItem = {
  service: SyncService;
  ids: Partial<IDs>;
  title: string;
  type: ManifestReceiverTypes;
  status: SyncStatus;
  progress: number;
  totalEpisodes?: number;
  updatedAt?: string;
  poster?: string;
  entryId?: string;
};

export class SyncSkipError extends Error {}

export const SYNC_SERVICE_NAMES: Record<SyncService, string> = {
  [Receivers.ANILIST]: 'AniList',
  [Receivers.KITSU]: 'Kitsu',
  [Receivers.SIMKL]: 'Simkl',
  [Receivers.MDBLIST]: 'MDBList',
  [Importers.STREMIO]: 'Stremio',
};

export const isSyncService = (id: string): id is SyncService =>
  id === Receivers.ANILIST ||
  id === Receivers.KITSU ||
  id === Receivers.SIMKL ||
  id === Receivers.MDBLIST ||
  id === Importers.STREMIO;

export const isReadOnlySyncService = (_service: SyncService): boolean => false;

export const getSyncProgress = (item: SyncLibraryItem): number => {
  if (item.status === 'planned') {
    return 0;
  }
  let progress = item.progress;
  if (item.status === 'completed' && progress <= 0) {
    progress =
      item.type === ManifestReceiverTypes.MOVIE ? 1 : (item.totalEpisodes ?? 0);
  }
  if (item.totalEpisodes && progress > item.totalEpisodes) {
    return item.totalEpisodes;
  }
  return progress;
};
