import { Importers } from '~/utils/importer/types/importers';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { Receivers } from '~/utils/receiver/types/receivers';
import {
  canResolveMDBListIds,
  hasMDBListIds,
} from '~/utils/receivers/mdblist/api/ids';

import type { SyncLibraryItem, SyncService } from '../library-item';
import { getSyncProgress } from '../library-item';

function isAnimeItem(item: SyncLibraryItem): boolean {
  if (item.type === ManifestReceiverTypes.ANIME) {
    return true;
  }
  if (item.service === Receivers.ANILIST || item.service === Receivers.KITSU) {
    return true;
  }
  return Boolean(item.ids.anilist || item.ids.kitsu || item.ids.mal);
}

function isSupportedType(service: SyncService, item: SyncLibraryItem): boolean {
  if (service === Importers.STREMIO) {
    return (
      item.type === ManifestReceiverTypes.MOVIE ||
      item.type === ManifestReceiverTypes.SERIES ||
      item.type === ManifestReceiverTypes.ANIME
    );
  }
  if (service === Receivers.SIMKL) {
    return (
      item.type === ManifestReceiverTypes.ANIME ||
      item.type === ManifestReceiverTypes.MOVIE ||
      item.type === ManifestReceiverTypes.SERIES
    );
  }
  return isAnimeItem(item);
}

function hasSupportedSimklStatus(item: SyncLibraryItem): boolean {
  if (item.status === 'paused' || item.status === 'dropped') {
    return false;
  }
  if (item.type === ManifestReceiverTypes.MOVIE) {
    return item.status === 'planned' || item.status === 'completed';
  }
  if (item.status === 'watching') {
    return getSyncProgress(item) > 0;
  }
  return true;
}

function hasSupportedMDBListStatus(item: SyncLibraryItem): boolean {
  if (item.status === 'paused') {
    return false;
  }
  if (item.type === ManifestReceiverTypes.MOVIE) {
    return item.status === 'planned' || item.status === 'completed';
  }
  if (item.status === 'watching') {
    return getSyncProgress(item) > 0;
  }
  return true;
}

function hasSupportedStremioStatus(item: SyncLibraryItem): boolean {
  if (item.status === 'paused' || item.status === 'dropped') {
    return false;
  }
  if (item.type === ManifestReceiverTypes.MOVIE) {
    return item.status === 'planned' || item.status === 'completed';
  }
  if (item.status === 'watching') {
    return getSyncProgress(item) > 0;
  }
  return true;
}

function hasStremioIds(item: SyncLibraryItem): boolean {
  return Boolean(
    item.ids.imdb || item.entryId || canResolveMDBListIds(item.ids),
  );
}

export function isSyncSupported(
  service: SyncService,
  item: SyncLibraryItem,
): boolean {
  if (!isSupportedType(service, item)) {
    return false;
  }
  if (service === Receivers.SIMKL) {
    return hasSupportedSimklStatus(item);
  }
  if (service === Receivers.MDBLIST) {
    return (
      (hasMDBListIds(item.ids, item.type) || canResolveMDBListIds(item.ids)) &&
      hasSupportedMDBListStatus(item)
    );
  }
  if (service === Importers.STREMIO) {
    return hasStremioIds(item) && hasSupportedStremioStatus(item);
  }
  return true;
}
