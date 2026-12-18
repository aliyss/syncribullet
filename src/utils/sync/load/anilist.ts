import { ManifestReceiverTypes } from '~/utils/manifest';
import { Receivers } from '~/utils/receiver/types/receivers';
import { getAnilistCurrentUser } from '~/utils/receivers/anilist/api/current-user';
import { getAnilistMetaPreviews } from '~/utils/receivers/anilist/api/meta-previews';
import type { AnimeListResponse } from '~/utils/receivers/anilist/types/anilist/library';
import type { AnilistCatalogStatus } from '~/utils/receivers/anilist/types/catalog/catalog-status';
import { AnilistCatalogType } from '~/utils/receivers/anilist/types/catalog/catalog-type';
import type { AnilistUserSettings } from '~/utils/receivers/anilist/types/user-settings';

import type { SyncLibraryItem, SyncStatus } from '../library-item';

const PAGE_SIZE = 100;
const MAX_PAGES = 50;

const STATUSES: AnilistCatalogStatus[] = [
  'CURRENT',
  'REPEATING',
  'PLANNING',
  'COMPLETED',
  'PAUSED',
  'DROPPED',
];

const STATUS_MAP: Record<AnilistCatalogStatus, SyncStatus> = {
  CURRENT: 'watching',
  REPEATING: 'watching',
  PLANNING: 'planned',
  COMPLETED: 'completed',
  PAUSED: 'paused',
  DROPPED: 'dropped',
};

type AnilistEntry =
  AnimeListResponse['MediaListCollection']['lists'][number]['entries'][number];

function mapEntry(entry: AnilistEntry): SyncLibraryItem {
  const media = entry.media;
  const status = STATUS_MAP[entry.status];
  let progress = entry.progress || 0;
  if (status === 'completed' && progress <= 0 && media.episodes) {
    progress = media.episodes;
  }

  return {
    service: Receivers.ANILIST,
    ids: {
      anilist: media.id,
      mal: media.idMal || undefined,
    },
    title:
      media.title.english ||
      media.title.romaji ||
      media.title.native ||
      media.title.userPreferred ||
      `AniList ${String(media.id)}`,
    type:
      media.format?.toUpperCase() === 'MOVIE'
        ? ManifestReceiverTypes.MOVIE
        : ManifestReceiverTypes.ANIME,
    status,
    progress,
    totalEpisodes: media.episodes || undefined,
    updatedAt: entry.updatedAt,
    poster:
      media.coverImage.large ||
      media.coverImage.medium ||
      media.coverImage.extraLarge ||
      undefined,
  };
}

async function loadStatus(
  status: AnilistCatalogStatus,
  config: AnilistUserSettings,
  user: Awaited<ReturnType<typeof getAnilistCurrentUser>>,
): Promise<Map<number, SyncLibraryItem>> {
  const items = new Map<number, SyncLibraryItem>();

  for (let chunk = 0; chunk < MAX_PAGES; chunk += 1) {
    const response = await getAnilistMetaPreviews(
      AnilistCatalogType.ANIME,
      status,
      config,
      user,
      chunk,
      PAGE_SIZE,
    );
    const entries = response.MediaListCollection.lists.flatMap(
      (list) => list.entries,
    );

    for (const entry of entries) {
      if (!items.has(entry.media.id)) {
        items.set(entry.media.id, mapEntry(entry));
      }
    }

    if (entries.length < PAGE_SIZE) {
      break;
    }
  }

  return items;
}

export async function loadAnilistLibrary(
  config: AnilistUserSettings,
): Promise<SyncLibraryItem[]> {
  const user = await getAnilistCurrentUser(config);
  const pages = await Promise.all(
    STATUSES.map((status) => loadStatus(status, config, user)),
  );
  const items = new Map<number, SyncLibraryItem>();

  for (const page of pages) {
    for (const [id, item] of page) {
      if (!items.has(id)) {
        items.set(id, item);
      }
    }
  }

  return [...items.values()];
}
