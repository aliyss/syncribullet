import { ManifestReceiverTypes } from '~/utils/manifest';
import { getMappingIdsKitsu } from '~/utils/mappings/kitsu';
import { Receivers } from '~/utils/receiver/types/receivers';
import { getKitsuCurrentUser } from '~/utils/receivers/kitsu/api/current-user';
import { getKitsuMetaPreviews } from '~/utils/receivers/kitsu/api/meta-previews';
import type { KitsuCatalogStatus } from '~/utils/receivers/kitsu/types/catalog/catalog-status';
import { KitsuCatalogType } from '~/utils/receivers/kitsu/types/catalog/catalog-type';
import type { KitsuLibraryEntry } from '~/utils/receivers/kitsu/types/kitsu/library-entry';
import type { KitsuUserSettings } from '~/utils/receivers/kitsu/types/user-settings';

import type { SyncLibraryItem, SyncStatus } from '../library-item';

const PAGE_SIZE = 100;
const MAX_PAGES = 50;

const STATUSES: KitsuCatalogStatus[] = [
  'current',
  'planned',
  'completed',
  'on_hold',
  'dropped',
];

const STATUS_MAP: Record<KitsuCatalogStatus, SyncStatus> = {
  current: 'watching',
  planned: 'planned',
  completed: 'completed',
  on_hold: 'paused',
  dropped: 'dropped',
};

async function mapEntry(
  entry: KitsuLibraryEntry,
  fallbackStatus: KitsuCatalogStatus,
): Promise<SyncLibraryItem> {
  const kitsuId = parseInt(entry.meta.id, 10);
  const mapping = await getMappingIdsKitsu(kitsuId);
  const anime = entry.meta.attributes;
  const titles = anime.titles;
  const status = STATUS_MAP[entry.attributes.status ?? fallbackStatus];

  return {
    service: Receivers.KITSU,
    ids: {
      kitsu: kitsuId,
      ...mapping,
    },
    title:
      titles.en ||
      titles.en_jp ||
      titles.en_us ||
      titles.ja_jp ||
      `Kitsu ${String(kitsuId)}`,
    type:
      anime.showType.toLowerCase() === 'movie'
        ? ManifestReceiverTypes.MOVIE
        : ManifestReceiverTypes.ANIME,
    status,
    progress: entry.attributes.progress ?? 0,
    totalEpisodes: anime.episodeCount || undefined,
    updatedAt: entry.attributes.updatedAt,
    poster:
      anime.posterImage.medium ||
      anime.posterImage.large ||
      anime.posterImage.original ||
      undefined,
    entryId: entry.id,
  };
}

export async function loadKitsuLibrary(
  config: KitsuUserSettings,
): Promise<SyncLibraryItem[]> {
  const user = await getKitsuCurrentUser(config);
  const items = new Map<string, SyncLibraryItem>();

  for (const status of STATUSES) {
    for (let page = 0; page < MAX_PAGES; page += 1) {
      let entries: KitsuLibraryEntry[] = [];
      try {
        entries = await getKitsuMetaPreviews(
          KitsuCatalogType.ANIME,
          status,
          config,
          user,
          page * PAGE_SIZE,
          PAGE_SIZE,
        );
      } catch (error) {
        if ((error as Error).message === 'No catalog data found!') {
          break;
        }
        throw error;
      }

      const mapped = await Promise.all(
        entries.map((entry) => mapEntry(entry, status)),
      );
      for (const item of mapped) {
        const key = item.entryId ?? item.title;
        if (!items.has(key)) {
          items.set(key, item);
        }
      }

      if (entries.length < PAGE_SIZE) {
        break;
      }
    }
  }

  return [...items.values()];
}
