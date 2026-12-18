import type { LibraryEvent, MediaCount, PlayerEvent } from '../events/event';
import { exists } from '../helpers/array';
import { ManifestReceiverTypes } from '../manifest';
import type { IDs } from './types/id';
import type { ManifestReceiverTypesMapping } from './types/manifest-types';
import type { ReceiverMCITypes } from './types/receivers';

export type ReceiverSyncEventInput<
  MCIT extends ReceiverMCITypes,
  E extends PlayerEvent | LibraryEvent,
> = {
  event: E;
  ids: Partial<IDs>;
  potentialType: ManifestReceiverTypes;
  receiverCatalogType: MCIT['receiverCatalogType'] | undefined;
};

export function canSyncReceiverEvent(
  syncTypes: ManifestReceiverTypes[],
  ids: Partial<IDs>,
  potentialType: ManifestReceiverTypes,
): boolean {
  if (
    (ids.kitsu || ids['kitsu-nsfw'] || ids.anilist || ids.mal) &&
    !syncTypes.includes(ManifestReceiverTypes.ANIME)
  ) {
    return false;
  }
  return syncTypes.includes(potentialType);
}

export function buildLibrarySyncCounts(
  event: LibraryEvent,
): (MediaCount | undefined)[] {
  if (event.action !== 'watched') {
    return [];
  }
  return event.episodes.length ? event.episodes : [event.count];
}

export function buildLibraryEpisodeCounts(event: LibraryEvent): MediaCount[] {
  if (event.episodes.length) {
    return event.episodes;
  }
  return event.count ? [event.count] : [];
}

const PLAYER_FINISHED_RATIO = 0.8;

export function isPlayerEventFinished(event: PlayerEvent): boolean {
  if (event.action === 'start' || event.durationMs <= 0) {
    return false;
  }
  return event.currentTimeMs / event.durationMs >= PLAYER_FINISHED_RATIO;
}

export function buildPlayerProgressCount(
  event: PlayerEvent,
): MediaCount | undefined {
  if (!event.count) {
    return undefined;
  }
  const episode = isPlayerEventFinished(event)
    ? event.count.episode
    : Math.max(0, event.count.episode - 1);
  return { season: event.count.season, episode };
}

export function convertManifestTypeToLibraryType<MCIT extends ReceiverMCITypes>(
  mapping: ManifestReceiverTypesMapping<MCIT['receiverCatalogType']>,
  type?: ManifestReceiverTypes,
): MCIT['receiverCatalogType'][] {
  return Object.entries(mapping)
    .map(([key, value]) => {
      if (value === type) {
        return key as MCIT['receiverCatalogType'];
      }
    })
    .filter(exists);
}
