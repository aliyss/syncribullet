import { axiosCache } from '~/utils/axios/cache';
import { Importers } from '~/utils/importer/types/importers';
import { getStremioLibraryItems } from '~/utils/importers/stremio/api/library-items';
import type { StremioImportLibraryItem } from '~/utils/importers/stremio/types/library-item';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { getMappingsHaglundIMDB } from '~/utils/mappings/haglund';
import { createIDsFromCatalogString } from '~/utils/receiver/types/catalog-id';
import type { IDs } from '~/utils/receiver/types/id';
import { testMaybeAnime } from '~/utils/receiver/types/id';
import { BitField8 } from '~/utils/string/bitfield8';

import type { SyncLibraryItem, SyncStatus } from '../library-item';

export type StremioSyncConfig = {
  auth?: {
    authKey: string;
  };
};

const BATCH_SIZE = 8;

function watchedCount(serialized?: string): number {
  if (!serialized) {
    return 0;
  }
  try {
    const packed = serialized.split(':').pop();
    if (!packed) {
      return 0;
    }
    const bitfield = BitField8.fromPacked(atob(packed));
    let count = 0;
    for (let i = 0; i < bitfield.length; i++) {
      if (bitfield.get(i)) {
        count += 1;
      }
    }
    return count;
  } catch {
    return 0;
  }
}

function mapState(
  data: StremioImportLibraryItem,
  count?: { season: number; episode: number },
): { status: SyncStatus; progress: number } {
  const watched = Boolean(data.state.flaggedWatched || data.state.timesWatched);
  if (data.type === 'movie') {
    return {
      status: watched ? 'completed' : 'planned',
      progress: watched ? 1 : 0,
    };
  }

  const countFromWatched = watchedCount(data.state.watched);
  const progress =
    countFromWatched ||
    data.state.timesWatched ||
    data.state.episode ||
    count?.episode ||
    0;
  const completed = Boolean(data.state.flaggedWatched);
  if (completed) {
    return { status: 'completed', progress };
  }
  if (
    countFromWatched > 0 ||
    data.state.lastWatched ||
    data.state.season ||
    data.state.episode ||
    data.state.watched
  ) {
    return { status: 'watching', progress };
  }
  return { status: 'planned', progress: 0 };
}

function normalizeTitle(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function pickMappingByTitle<T extends Partial<IDs>>(
  mappings: T[],
  title: string,
): Promise<T | undefined> {
  const anilistIds = mappings
    .map((mapping) => mapping.anilist)
    .filter((id): id is number => id !== undefined);
  if (anilistIds.length < 2 || !title) {
    return undefined;
  }
  try {
    const response = await axiosCache('https://graphql.anilist.co', {
      id: `anilist-titles-${anilistIds.sort((a, b) => a - b).join(',')}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      data: {
        query:
          'query($ids:[Int]){Page(perPage:50){media(id_in:$ids){id title{english romaji native}}}}',
        variables: { ids: anilistIds },
      },
      cache: {
        ttl: 1000 * 60 * 60 * 24,
        interpretHeader: false,
        methods: ['get', 'post'],
      },
    });
    const media = response.data?.data?.Page?.media as
      | {
          id: number;
          title: { english?: string; romaji?: string; native?: string };
        }[]
      | undefined;
    if (!media) {
      return undefined;
    }
    const target = normalizeTitle(title);
    const match = media.find((entry) => {
      const titles = [
        entry.title.english,
        entry.title.romaji,
        entry.title.native,
      ]
        .filter(Boolean)
        .map((value) => normalizeTitle(value as string));
      return titles.some(
        (candidate) =>
          candidate === target ||
          candidate.includes(target) ||
          target.includes(candidate),
      );
    });
    return match
      ? mappings.find((mapping) => mapping.anilist === match.id)
      : undefined;
  } catch {
    return undefined;
  }
}

async function resolveStoredIds(
  data: StremioImportLibraryItem,
  parsed: Partial<IDs>,
): Promise<Partial<IDs>> {
  const stored =
    data._syncIds && typeof data._syncIds === 'object'
      ? data._syncIds
      : undefined;
  const ids: Partial<IDs> = { ...parsed, ...stored };
  if (ids.anilist || ids.kitsu || ids.mal || !ids.imdb) {
    return ids;
  }
  try {
    const mappings = await getMappingsHaglundIMDB(ids.imdb);
    const mapped =
      (await pickMappingByTitle(mappings, data.name || '')) ?? mappings[0];
    return mapped ? { ...mapped, ...ids } : ids;
  } catch {
    return ids;
  }
}

async function mapEntry(
  data: StremioImportLibraryItem,
): Promise<SyncLibraryItem> {
  const parsed = createIDsFromCatalogString(data._id);
  const ids = await resolveStoredIds(data, parsed.ids);
  const { status, progress } = mapState(data, parsed.count);
  const modified = new Date(data._mtime);

  return {
    service: Importers.STREMIO,
    ids,
    title: data.name || 'Stremio item',
    type: testMaybeAnime(ids)
      ? ManifestReceiverTypes.ANIME
      : data.type === 'movie'
        ? ManifestReceiverTypes.MOVIE
        : ManifestReceiverTypes.SERIES,
    status,
    progress,
    updatedAt: Number.isNaN(modified.getTime())
      ? undefined
      : modified.toISOString(),
    poster: data.poster,
    entryId: data._id,
  };
}

export async function loadStremioLibrary(
  config: StremioSyncConfig,
): Promise<SyncLibraryItem[]> {
  const entries = (await getStremioLibraryItems(config.auth)).filter(
    (entry) => !entry.removed,
  );
  const items: SyncLibraryItem[] = [];
  for (let index = 0; index < entries.length; index += BATCH_SIZE) {
    const batch = entries.slice(index, index + BATCH_SIZE);
    items.push(...(await Promise.all(batch.map((entry) => mapEntry(entry)))));
  }
  return items;
}
